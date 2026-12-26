use serde::Serialize;
use std::process::Command;
use std::sync::Mutex;
use sysinfo::{Components, Disks, Networks, System};

static SYS: Mutex<Option<System>> = Mutex::new(None);
static NETS: Mutex<Option<Networks>> = Mutex::new(None);
static DISKS: Mutex<Option<Disks>> = Mutex::new(None);
static COMPS: Mutex<Option<Components>> = Mutex::new(None);

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct CpuInfo {
    pub name: String,
    pub usage: f32,
    pub cores_physical: usize,
    pub cores_logical: usize,
    pub frequency_mhz: u64,
    pub per_core: Vec<f32>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct MemoryInfo {
    pub total: u64,
    pub used: u64,
    pub available: u64,
    pub swap_total: u64,
    pub swap_used: u64,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct DiskInfo {
    pub name: String,
    pub mount_point: String,
    pub file_system: String,
    pub total: u64,
    pub available: u64,
    pub is_removable: bool,
    pub kind: String,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct NetInfo {
    pub name: String,
    pub received_total: u64,
    pub transmitted_total: u64,
    pub received_per_sec: u64,
    pub transmitted_per_sec: u64,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct TempInfo {
    pub label: String,
    pub temperature_c: Option<f32>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct SystemSnapshot {
    pub cpu: CpuInfo,
    pub memory: MemoryInfo,
    pub disks: Vec<DiskInfo>,
    pub networks: Vec<NetInfo>,
    pub temps: Vec<TempInfo>,
    pub uptime_seconds: u64,
    pub hostname: String,
    pub os_name: String,
    pub os_version: String,
    pub arch: String,
    pub boot_time: u64,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ProcessInfo {
    pub pid: u32,
    pub name: String,
    pub cpu_usage: f32,
    pub memory: u64,
    pub status: String,
    pub exe: Option<String>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct GpuInfo {
    pub name: String,
    pub driver_version: Option<String>,
    pub adapter_ram: Option<u64>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct BatteryInfo {
    pub present: bool,
    pub status: Option<String>,
    pub estimated_charge_percent: Option<u32>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct DevToolInfo {
    pub name: String,
    pub version: Option<String>,
    pub available: bool,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct SystemDetails {
    pub gpus: Vec<GpuInfo>,
    pub battery: BatteryInfo,
    pub dev_tools: Vec<DevToolInfo>,
}

fn run_ps(script: &str) -> Option<String> {
    let out = Command::new("powershell")
        .args(["-NoProfile", "-Command", script])
        .output()
        .ok()?;
    if !out.status.success() { return None; }
    let s = String::from_utf8_lossy(&out.stdout).trim().to_string();
    if s.is_empty() { None } else { Some(s) }
}

fn get_gpus() -> Vec<GpuInfo> {
    let script = "Get-CimInstance Win32_VideoController | Select-Object Name,DriverVersion,AdapterRAM | ConvertTo-Json -Compress";
    let Some(raw) = run_ps(script) else { return vec![]; };
    let parsed: Result<serde_json::Value, _> = serde_json::from_str(&raw);
    let Ok(v) = parsed else { return vec![]; };
    let arr = match &v {
        serde_json::Value::Array(a) => a.clone(),
        serde_json::Value::Object(_) => vec![v],
        _ => vec![],
    };
    arr.into_iter().map(|o| GpuInfo {
        name: o.get("Name").and_then(|x| x.as_str()).unwrap_or("Unknown GPU").to_string(),
        driver_version: o.get("DriverVersion").and_then(|x| x.as_str()).map(|s| s.to_string()),
        adapter_ram: o.get("AdapterRAM").and_then(|x| x.as_u64()),
    }).collect()
}

fn get_battery() -> BatteryInfo {
    let script = "Get-CimInstance Win32_Battery | Select-Object EstimatedChargeRemaining,BatteryStatus | ConvertTo-Json -Compress";
    let Some(raw) = run_ps(script) else { return BatteryInfo { present: false, status: None, estimated_charge_percent: None }; };
    let parsed: Result<serde_json::Value, _> = serde_json::from_str(&raw);
    let Ok(v) = parsed else { return BatteryInfo { present: false, status: None, estimated_charge_percent: None }; };
    let obj = match &v {
        serde_json::Value::Array(a) => a.first().cloned().unwrap_or(serde_json::Value::Null),
        serde_json::Value::Object(_) => v,
        _ => serde_json::Value::Null,
    };
    if obj.is_null() { return BatteryInfo { present: false, status: None, estimated_charge_percent: None }; }
    let pct = obj.get("EstimatedChargeRemaining").and_then(|x| x.as_u64()).map(|x| x as u32);
    let status_code = obj.get("BatteryStatus").and_then(|x| x.as_u64()).unwrap_or(0);
    let status = match status_code {
        1 => "Discharging", 2 => "On AC / Charging", 3 => "Fully charged", 4 => "Low", 5 => "Critical",
        6 => "Charging", 7 => "Charging and high", 8 => "Charging and low", 9 => "Charging and critical",
        10 => "Undefined", 11 => "Partially charged", _ => "Unknown",
    }.to_string();
    BatteryInfo { present: true, status: Some(status), estimated_charge_percent: pct }
}

fn tool_version(cmd: &str, args: &[&str]) -> Option<String> {
    let out = Command::new(cmd).args(args).output().ok()?;
    if !out.status.success() { return None; }
    let s = String::from_utf8_lossy(&out.stdout).trim().to_string();
    let s = if s.is_empty() { String::from_utf8_lossy(&out.stderr).trim().to_string() } else { s };
    if s.is_empty() { None } else { Some(s.lines().next().unwrap_or(&s).trim().to_string()) }
}

fn get_dev_tools() -> Vec<DevToolInfo> {
    let checks: Vec<(&str, &str, Vec<&str>)> = vec![
        ("Node.js", "node", vec!["--version"]), ("npm", "npm", vec!["--version"]), ("Git", "git", vec!["--version"]),
        ("Python", "python", vec!["--version"]), ("Cargo", "cargo", vec!["--version"]), ("Rustc", "rustc", vec!["--version"]),
    ];
    checks.into_iter().map(|(name, cmd, args)| {
        let version = tool_version(cmd, &args);
        DevToolInfo { name: name.to_string(), available: version.is_some(), version }
    }).collect()
}

#[tauri::command]
pub fn sys_snapshot() -> SystemSnapshot {
    let mut sys_guard = SYS.lock().unwrap();
    let sys = sys_guard.get_or_insert_with(|| { let mut s = System::new_all(); s.refresh_all(); s });
    sys.refresh_cpu_all();
    sys.refresh_memory();
    let cpu_name = sys.cpus().first().map(|c| c.brand().to_string()).unwrap_or_else(|| "Unknown CPU".into());
    let cpu_usage = sys.global_cpu_usage();
    let per_core: Vec<f32> = sys.cpus().iter().map(|c| c.cpu_usage()).collect();
    let frequency_mhz = sys.cpus().iter().map(|c| c.frequency()).max().unwrap_or(0);
    let cores_logical = sys.cpus().len();
    let cores_physical = sys.physical_core_count().unwrap_or(cores_logical);

    let mut disks_guard = DISKS.lock().unwrap();
    let disks = disks_guard.get_or_insert_with(Disks::new_with_refreshed_list);
    disks.refresh(true);
    let disk_infos: Vec<DiskInfo> = disks.list().iter().map(|d| DiskInfo {
        name: d.name().to_string_lossy().to_string(),
        mount_point: d.mount_point().to_string_lossy().to_string(),
        file_system: d.file_system().to_string_lossy().to_string(),
        total: d.total_space(), available: d.available_space(), is_removable: d.is_removable(), kind: format!("{:?}", d.kind()),
    }).collect();

    let mut nets_guard = NETS.lock().unwrap();
    let nets = nets_guard.get_or_insert_with(Networks::new_with_refreshed_list);
    nets.refresh(true);
    let net_infos: Vec<NetInfo> = nets.iter().map(|(name, n)| NetInfo {
        name: name.to_string(), received_total: n.total_received(), transmitted_total: n.total_transmitted(), received_per_sec: n.received(), transmitted_per_sec: n.transmitted(),
    }).collect();

    let mut comps_guard = COMPS.lock().unwrap();
    let comps = comps_guard.get_or_insert_with(Components::new_with_refreshed_list);
    comps.refresh(true);
    let temps: Vec<TempInfo> = comps.iter().map(|c| TempInfo { label: c.label().to_string(), temperature_c: c.temperature() }).collect();

    SystemSnapshot {
        cpu: CpuInfo { name: cpu_name, usage: cpu_usage, cores_physical, cores_logical, frequency_mhz, per_core },
        memory: MemoryInfo { total: sys.total_memory(), used: sys.used_memory(), available: sys.available_memory(), swap_total: sys.total_swap(), swap_used: sys.used_swap() },
        disks: disk_infos, networks: net_infos, temps,
        uptime_seconds: System::uptime(), hostname: System::host_name().unwrap_or_else(|| "Unknown".into()),
        os_name: System::name().unwrap_or_else(|| "Windows".into()), os_version: System::long_os_version().unwrap_or_else(|| std::env::consts::OS.to_string()),
        arch: std::env::consts::ARCH.to_string(), boot_time: System::boot_time(),
    }
}

static PROCS: Mutex<Option<System>> = Mutex::new(None);

#[tauri::command]
pub fn sys_processes(limit: Option<usize>) -> Vec<ProcessInfo> {
    let mut guard = PROCS.lock().unwrap();
    let sys = guard.get_or_insert_with(System::new_all);
    sys.refresh_processes(sysinfo::ProcessesToUpdate::All, true);
    let mut items: Vec<ProcessInfo> = sys.processes().iter().map(|(pid, p)| ProcessInfo {
        pid: pid.as_u32(), name: p.name().to_string_lossy().to_string(), cpu_usage: p.cpu_usage(), memory: p.memory(), status: format!("{:?}", p.status()), exe: p.exe().map(|e| e.to_string_lossy().to_string()),
    }).collect();
    items.sort_by(|a, b| b.cpu_usage.partial_cmp(&a.cpu_usage).unwrap_or(std::cmp::Ordering::Equal).then_with(|| b.memory.cmp(&a.memory)));
    items.truncate(limit.unwrap_or(15));
    items
}

static DETAILS: Mutex<Option<SystemDetails>> = Mutex::new(None);

#[tauri::command]
pub fn sys_details() -> SystemDetails {
    let mut g = DETAILS.lock().unwrap();
    if let Some(d) = g.clone() { return d; }
    let d = SystemDetails { gpus: get_gpus(), battery: get_battery(), dev_tools: get_dev_tools() };
    *g = Some(d.clone());
    d
}

#[tauri::command]
pub fn sys_kill_process(pid: u32) -> Result<(), String> {
    // safety: refuse obvious system-critical PIDs
    if pid == 0 || pid == 4 { return Err("Refusing to terminate a critical system process.".into()); }
    let out = Command::new("taskkill").args(["/PID", &pid.to_string(), "/T"]).output().map_err(|e| format!("Failed to run taskkill: {e}"))?;
    if out.status.success() { Ok(()) } else {
        let err = String::from_utf8_lossy(&out.stderr).trim().to_string();
        let out_s = String::from_utf8_lossy(&out.stdout).trim().to_string();
        Err(if err.is_empty() { out_s } else { err })
    }
}
