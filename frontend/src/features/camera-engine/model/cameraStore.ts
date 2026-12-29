import { create } from 'zustand';

export type CameraStatus = 'idle' | 'connecting' | 'ready' | 'demo-studio' | 'error';

export interface CameraDeviceOption {
  deviceId: string;
  label: string;
}

export interface CameraStoreState {
  devices: CameraDeviceOption[];
  selectedDeviceId: string | null;
  mirrorPreview: boolean;
  unmirrorCapture: boolean;
  exposureBias: number;
  status: CameraStatus;
  errorMessage: string | null;
  setDevices: (devices: CameraDeviceOption[]) => void;
  setSelectedDeviceId: (deviceId: string | null) => void;
  setMirrorPreview: (value: boolean) => void;
  setUnmirrorCapture: (value: boolean) => void;
  setExposureBias: (value: number) => void;
  setStatus: (status: CameraStatus, errorMessage?: string | null) => void;
}

export const useCameraStore = create<CameraStoreState>()((set) => ({
  devices: [],
  selectedDeviceId: null,
  mirrorPreview: true,
  unmirrorCapture: true,
  exposureBias: 0,
  status: 'idle',
  errorMessage: null,
  setDevices: (devices) => set({ devices }),
  setSelectedDeviceId: (selectedDeviceId) => set({ selectedDeviceId }),
  setMirrorPreview: (mirrorPreview) => set({ mirrorPreview }),
  setUnmirrorCapture: (unmirrorCapture) => set({ unmirrorCapture }),
  setExposureBias: (exposureBias) =>
    set({ exposureBias: Math.max(-0.5, Math.min(0.5, exposureBias)) }),
  setStatus: (status, errorMessage = null) => set({ status, errorMessage }),
}));
