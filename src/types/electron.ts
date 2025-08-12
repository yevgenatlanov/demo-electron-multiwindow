export interface ElectronAPI {
  createWindow: () => Promise<void>;
  createChartWindow: () => Promise<void>;
  navigateTo: (path: string) => Promise<void>;
  navigateMainWindow: (path: string) => Promise<void>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
