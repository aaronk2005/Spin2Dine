import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir:"./tests/browser",
  timeout:45000,
  expect:{timeout:10000},
  workers:1,
  fullyParallel:false,
  use:{baseURL:"http://localhost:3014",reducedMotion:"reduce",trace:"retain-on-failure",screenshot:"only-on-failure"},
  webServer:{
    command:"npm run dev",
    url:"http://localhost:3014",
    timeout:120000,
    reuseExistingServer:false,
    // These values point only to the intercepted test service, never a real account.
    env:{PORT:"3014",VITE_SUPABASE_URL:"https://spin2dine-test.supabase.co",VITE_SUPABASE_PUBLISHABLE_KEY:"sb_publishable_test_only"},
  },
});
