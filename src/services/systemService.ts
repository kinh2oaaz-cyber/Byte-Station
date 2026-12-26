import { tauriInvoke } from './tauri';

export interface CpuInfo { name: string; usage: number; coresPhysical: number; coresLogical: number; frequencyMhz: number; perCore: number[]; }
export interface MemoryInfo { total: number; used: number; available: number; swapTotal: number; swapUsed: number; }
export interface DiskInfo { name: string; mountPoint: string; fileSystem: string; total: number; available: number; isRemovable: boolean; kind: string; }
export interface NetInfo { name: string; receivedTotal: number; transmittedTotal: number; receivedPerSec: number; transmittedPerSec: number; }
export interface TempInfo { label: string; temperatureC: number | null; }
export interface SystemSnapshot {
  cpu: CpuInfo; memory: MemoryInfo; disks: DiskInfo[]; networks: NetInfo[]; temps: TempInfo[];
  uptimeSeconds: number; hostname: string; osName: string; osVersion: string; arch: string; bootTime: number;
}
export interface ProcessInfo { pid: number; name: string; cpuUsage: number; memory: number; status: string; exe: string | null; }
export interface GpuInfo { name: string; driverVersion: string | null; adapterRam: number | null; }
export interface BatteryInfo { present: boolean; status: string | null; estimatedChargePercent: number | null; }
export interface DevToolInfo { name: string; version: string | null; available: boolean; }
export interface SystemDetails { gpus: GpuInfo[]; battery: BatteryInfo; devTools: DevToolInfo[]; }

export const systemService = {
  snapshot: () => tauriInvoke<SystemSnapshot>('sys_snapshot'),
  processes: (limit = 20) => tauriInvoke<ProcessInfo[]>('sys_processes', { limit }),
  details: () => tauriInvoke<SystemDetails>('sys_details'),
  killProcess: (pid: number) => tauriInvoke<void>('sys_kill_process', { pid }),
};

