import type { BackendStatus } from '../types/sapa';

/**
 * Checks whether Firebase or Supabase client configuration is present in environment variables.
 * Never claims an official production database connection when running in demo mode.
 */
export function getDatabaseIntegrationStatus(): BackendStatus {
  const hasFirebase = Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
      import.meta.env.VITE_FIREBASE_PROJECT_ID
  );
  const hasSupabase = Boolean(
    import.meta.env.VITE_SUPABASE_URL &&
      import.meta.env.VITE_SUPABASE_ANON_KEY
  );

  if (hasFirebase) {
    return {
      mode: 'firebase',
      databaseConfigured: true,
      providerLabel: 'Firebase Firestore',
      notice:
        'Terhubung ke konfigurasi Firebase Firestore untuk pencatatan resmi perusahaan.',
    };
  }

  if (hasSupabase) {
    return {
      mode: 'supabase',
      databaseConfigured: true,
      providerLabel: 'Supabase PostgreSQL',
      notice:
        'Terhubung ke konfigurasi Supabase untuk pencatatan resmi perusahaan.',
    };
  }

  return {
    mode: 'demo',
    databaseConfigured: false,
    providerLabel: 'Mode Demo (Sesi Aplikasi)',
    notice:
      'Mode Demo aktif: database resmi Firebase/Supabase belum dikonfigurasi. Data simulasi hanya berjalan selama sesi server demo aktif.',
  };
}
