interface AppParams {
  appId: string;
  token: string;
  functionsVersion: string;
  appBaseUrl: string;
}

export const appParams: AppParams = {
  appId: (window as any)?.appParams?.appId || ((import.meta as any).env.VITE_BASE44_APP_ID as string) || '',
  token: (window as any)?.appParams?.token || ((import.meta as any).env.VITE_BASE44_TOKEN as string) || '',
  functionsVersion: (window as any)?.appParams?.functionsVersion || ((import.meta as any).env.VITE_BASE44_FUNCTIONS_VERSION as string) || 'v1',
  appBaseUrl: (window as any)?.appParams?.appBaseUrl || ((import.meta as any).env.VITE_BASE44_APP_BASE_URL as string) || window?.location?.origin || '',
};
