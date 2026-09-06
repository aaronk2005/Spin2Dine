import { test, expect, type Page } from "@playwright/test";

const restaurant={place_id:"test-restaurant",name:"Test Trattoria",rating:4.6,user_ratings_total:126,price_level:2,vicinity:"100 Test Street",geometry:{location:{lat:43.65,lng:-79.38}},opening_hours:{open_now:true,weekday_text:["Monday: 12:00–22:00"]},photos:[],reviews:[]};
const user={id:"11111111-1111-4111-8111-111111111111",aud:"authenticated",role:"authenticated",email:"test@example.com",email_confirmed_at:new Date().toISOString(),user_metadata:{display_name:"Test Diner"},app_metadata:{provider:"email",providers:["email"]},created_at:new Date().toISOString()};
function token() {
  return [Buffer.from(JSON.stringify({alg:"HS256",typ:"JWT"})).toString("base64url"),Buffer.from(JSON.stringify({sub:user.id,aud:"authenticated",role:"authenticated",exp:Math.floor(Date.now()/1000)+3600,iat:Math.floor(Date.now()/1000),session_id:"22222222-2222-4222-8222-222222222222"})).toString("base64url"),"test-signature"].join(".");
}
async function fixtures(page:Page) {
  let saves:any[]=[];
  await page.route("**/api/**", async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==="/api/geocode")return route.fulfill({json:{status:"OK",results:[{geometry:{location:{lat:43.65,lng:-79.38}}}]}});
    if(path==="/api/places/autocomplete")return route.fulfill({json:{predictions:[]}});
    if(path==="/api/places/search")return route.fulfill({json:{status:"OK",restaurants:[restaurant],total:1}});
    if(path.startsWith("/api/places/details"))return route.fulfill({json:{status:"OK",result:restaurant}});
    return route.fulfill({status:404,json:{error:"Not found"}});
  });
  await page.route("https://spin2dine-test.supabase.co/**",async route=>{
    const url=new URL(route.request().url());
    const method=route.request().method();
    if(method==="OPTIONS")return route.fulfill({status:204,headers:{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*","Access-Control-Allow-Methods":"GET, POST, PATCH, DELETE, OPTIONS"}});
    if(url.pathname==="/auth/v1/token")return route.fulfill({json:{access_token:token(),token_type:"bearer",expires_in:3600,refresh_token:"test-refresh",user}});
    if(url.pathname==="/auth/v1/user")return route.fulfill({json:user});
    if(url.pathname==="/auth/v1/signup")return route.fulfill({json:{...user,identities:[]}});
    if(url.pathname==="/auth/v1/recover")return route.fulfill({json:{}});
    if(url.pathname==="/auth/v1/logout")return route.fulfill({status:204});
    if(url.pathname==="/rest/v1/saved_places") {
      if(method==="POST") {const body=route.request().postDataJSON();const rows=Array.isArray(body)?body:[body]; for(const row of rows)saves=[row,...saves.filter(item=>item.place_id!==row.place_id)];return route.fulfill({status:201,json:saves});}
      if(method==="DELETE") {saves=[];return route.fulfill({status:204});}
      return route.fulfill({json:saves});
    }
    return route.fulfill({status:404,json:{message:"Unexpected test request"}});
  });
}
test.beforeEach(async({page})=>{await fixtures(page);});

for(const width of [320,375,390,768,1280]) {
  test(`mobile and desktop layout fits at ${width}px`,async({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto("/");
    await expect(page.getByRole("heading",{name:"Where do you want to eat?"})).toBeVisible();
    await expect(page.getByRole("button",{name:"Start spinning",exact:true})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole("button",{name:"Sign in",exact:true}).click();
    const dialog=page.getByRole("dialog");
    await expect(dialog.getByRole("heading",{name:"Welcome back"})).toBeVisible();
    await expect(dialog).toHaveCSS("background-color","rgb(251, 251, 249)");
    const box=await dialog.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(width);
    await expect(dialog.getByLabel("Email",{exact:true})).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(page.getByRole("button",{name:"Sign in",exact:true})).toBeFocused();
  });
}

test("complete cuisine → restaurant → result flow works on a phone",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await page.getByRole("combobox",{name:"City, neighborhood, or address"}).fill("Toronto");
  await page.getByRole("button",{name:"Start spinning",exact:true}).click();
  const dialog=page.getByRole("dialog");
  await expect(dialog).toHaveCSS("background-color","rgb(251, 251, 249)");
  await dialog.getByRole("button",{name:"Spin cuisines",exact:true}).click();
  await expect(dialog.getByRole("button",{name:"Spin restaurants",exact:true})).toBeVisible();
  await dialog.getByRole("button",{name:"Spin restaurants",exact:true}).click();
  await expect(dialog.getByRole("heading",{name:"Your restaurant pick"})).toBeVisible();
  await expect(dialog.getByRole("heading",{name:restaurant.name,exact:true})).toBeVisible();
  await dialog.getByRole("button",{name:"Save",exact:true}).click();
  await expect(dialog.getByRole("button",{name:"Saved",exact:true})).toBeVisible();
  await dialog.getByRole("button",{name:"Spin restaurants again"}).click();
  await dialog.getByRole("button",{name:"Spin restaurants",exact:true}).click();
  await dialog.getByRole("button",{name:"View restaurant",exact:true}).click();
  await expect(page.getByRole("dialog").getByRole("heading",{name:restaurant.name,exact:true})).toBeVisible();
  await expect(page.getByRole("link",{name:"Directions"})).toHaveAttribute("href",/destination_place_id=test-restaurant/);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button",{name:"Start spinning",exact:true})).toBeFocused();
  await page.getByRole("button",{name:/^Saved/}).click();
  await expect(page.getByRole("heading",{name:restaurant.name,exact:true})).toBeVisible();
  await page.reload();
  await page.getByRole("button",{name:/^Saved/}).click();
  await expect(page.getByRole("heading",{name:restaurant.name,exact:true})).toBeVisible();
});

test("spin flow can recover from no matches and network failures",async({page})=>{
  await page.goto("/");
  await page.getByRole("combobox",{name:"City, neighborhood, or address"}).fill("Toronto");
  await page.route("**/api/places/search",route=>route.fulfill({json:{restaurants:[],status:"ZERO_RESULTS"}}));
  await page.getByRole("button",{name:"Start spinning",exact:true}).click();
  await page.getByRole("button",{name:"Spin cuisines",exact:true}).click();
  await expect(page.getByRole("heading",{name:/No .* matches/})).toBeVisible();
  await page.getByRole("button",{name:"Spin another cuisine"}).click();
  await page.route("**/api/places/search",route=>route.fulfill({status:503,json:{error:"Temporarily unavailable"}}));
  await page.getByRole("button",{name:"Spin cuisines",exact:true}).click();
  await expect(page.getByRole("alert")).toContainText("Temporarily unavailable");
  await page.route("**/api/places/search",route=>route.fulfill({json:{restaurants:[restaurant],status:"OK"}}));
  await page.getByRole("button",{name:"Try again",exact:true}).click();
  await expect(page.getByRole("button",{name:"Spin restaurants",exact:true})).toBeVisible();
});

test("signup confirmation and password-reset forms work on mobile",async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto("/");await page.getByRole("button",{name:"Sign in",exact:true}).click();
  const dialog=page.getByRole("dialog");
  await dialog.getByRole("button",{name:"Create an account"}).click();
  await dialog.getByLabel("Name",{exact:true}).fill("Test Diner");
  await dialog.getByLabel("Email",{exact:true}).fill(user.email);
  await dialog.getByLabel("Password",{exact:true}).fill("test-password-123");
  await dialog.getByRole("button",{name:"Show password"}).click();
  await expect(dialog.getByLabel("Password",{exact:true})).toHaveAttribute("type","text");
  await dialog.getByRole("button",{name:"Create account",exact:true}).click();
  await expect(dialog.getByRole("status")).toContainText("Check your email");
  await dialog.getByRole("button",{name:"Sign in",exact:true}).click();
  await dialog.getByRole("button",{name:"Forgot password?"}).click();
  await dialog.getByRole("button",{name:"Send reset link"}).click();
  await expect(dialog.getByRole("status")).toContainText("If an account exists");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button",{name:"Sign in",exact:true})).toBeFocused();
});

test("authenticated saves persist through refresh and remain separate from guest saves",async({page})=>{
  await page.goto("/");
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  const dialog=page.getByRole("dialog");
  await dialog.getByLabel("Email",{exact:true}).fill(user.email);
  await dialog.getByLabel("Password",{exact:true}).fill("test-password-123");
  await dialog.getByRole("button",{name:"Sign in",exact:true}).click();
  await expect(dialog).not.toBeVisible();await expect(page.getByRole("button",{name:"Account",exact:true})).toBeVisible();
  await page.getByRole("combobox",{name:"City, neighborhood, or address"}).fill("Toronto");
  await page.getByRole("button",{name:"Search restaurants",exact:true}).click();
  await page.getByRole("button",{name:`Save ${restaurant.name}`,exact:true}).click();
  await expect(page.getByRole("button",{name:`Unsave ${restaurant.name}`,exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button",{name:"Account",exact:true})).toBeVisible();
  await page.getByRole("button",{name:/^Saved/}).click();
  await expect(page.getByRole("heading",{name:restaurant.name,exact:true})).toBeVisible();
  await page.getByRole("button",{name:"Account",exact:true}).click();await page.getByRole("button",{name:"Sign out",exact:true}).click();
  await expect(page.getByRole("button",{name:"Sign in",exact:true}).first()).toBeVisible();
  await expect(page.getByRole("heading",{name:"No saved places yet"})).toBeVisible();
});

test("PKCE recovery updates the password on a short phone screen",async({page})=>{
  await page.setViewportSize({width:375,height:480});
  await page.goto("/");
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await page.getByRole("button",{name:"Forgot password?"}).click();
  await page.getByLabel("Email",{exact:true}).fill(user.email);
  const recovery=page.waitForRequest("**/auth/v1/recover**");
  await page.getByRole("button",{name:"Send reset link"}).click();
  const redirect=new URL(new URL((await recovery).url()).searchParams.get("redirect_to")!);
  await expect(page.getByRole("dialog").getByRole("status")).toContainText("If an account exists");
  redirect.searchParams.set("code","test-recovery-code");
  await page.goto(redirect.href);
  const dialog=page.getByRole("dialog");
  await expect(dialog.getByRole("heading",{name:"Choose a new password"})).toBeVisible();
  await dialog.getByLabel("New password",{exact:true}).fill("new-test-password-123");
  const update=page.waitForRequest(request=>request.url().includes("/auth/v1/user") && request.method()==="PUT");
  await dialog.getByRole("button",{name:"Update password",exact:true}).click();
  expect((await update).postDataJSON().password).toBe("new-test-password-123");
  await expect(dialog.getByRole("status")).toContainText("Your password has been updated");
  const box=await dialog.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);expect(box!.y+box!.height).toBeLessThanOrEqual(480);
  await dialog.getByRole("button",{name:"Continue to restaurants"}).click();
  await expect(dialog).not.toBeVisible();await expect(page).toHaveURL(/\/$/);
});

test("expired auth links and rejected login recover with a clear error",async({page})=>{
  await page.goto("/auth/callback#error=access_denied&error_code=otp_expired");
  const dialog=page.getByRole("dialog");
  await expect(dialog.getByRole("alert")).toContainText("expired or is invalid");
  await page.route("**/auth/v1/token**",route=>route.fulfill({status:400,json:{code:"invalid_credentials",msg:"Invalid login credentials"}}));
  await dialog.getByLabel("Email",{exact:true}).fill(user.email);
  await dialog.getByLabel("Password",{exact:true}).fill("wrong-password");
  await dialog.getByRole("button",{name:"Sign in",exact:true}).click();
  await expect(dialog.getByRole("alert")).toContainText("Invalid login credentials");
  await expect(dialog.getByRole("button",{name:"Sign in",exact:true})).toBeEnabled();
  await dialog.getByRole("button",{name:"Forgot password?"}).click();
  await expect(dialog.getByRole("button",{name:"Send reset link"})).toBeVisible();
});

test("spin carries selected filters and cancelling ignores a late search",async({page})=>{
  await page.goto("/");
  await page.getByRole("combobox",{name:"City, neighborhood, or address"}).fill("Toronto");
  await page.getByRole("combobox",{name:"Search radius"}).selectOption("3");
  await page.getByRole("button",{name:"Price $$",exact:true}).click();
  await page.getByRole("button",{name:"Open now",exact:true}).click();
  let finish:(()=>void)|undefined;
  const gate=new Promise<void>(resolve=>{finish=resolve;});
  await page.route("**/api/places/search",async route=>{await gate;await route.fulfill({json:{restaurants:[restaurant],status:"OK"}}).catch(()=>{});});
  const search=page.waitForRequest("**/api/places/search");
  await page.getByRole("button",{name:"Start spinning",exact:true}).click();
  await page.getByRole("button",{name:"Spin cuisines",exact:true}).click();
  const body=(await search).postDataJSON();
  expect(body).toMatchObject({radius:3000,priceRanges:[2],openNow:true});expect(body.cuisine).toBeTruthy();
  await page.getByRole("button",{name:"Back to cuisines",exact:true}).click();
  finish!();
  await expect(page.getByRole("button",{name:"Spin cuisines",exact:true})).toBeVisible();
  await expect(page.getByRole("button",{name:"Spin restaurants",exact:true})).not.toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button",{name:"Start spinning",exact:true})).toBeFocused();
});

test("custom cuisine wheel and center button respect the chosen options",async({page})=>{
  await page.setViewportSize({width:320,height:740});
  await page.goto("/");
  await page.getByRole("combobox",{name:"City, neighborhood, or address"}).fill("Toronto");
  await page.getByRole("button",{name:"Start spinning",exact:true}).click();
  const dialog=page.getByRole("dialog");
  await dialog.locator(".spin-customize summary").click();
  for(const name of ["Italian","Mexican","Indian","Thai","Chinese","Korean","Mediterranean","American","Vietnamese","French","Spanish"]) {
    await dialog.locator(".spin-choice-chips").getByRole("button",{name:new RegExp(name)}).click();
  }
  await expect(dialog.locator(".spin-choice-chips").getByRole("button",{name:/Japanese/})).toBeDisabled();
  expect(await dialog.evaluate(element=>element.scrollWidth<=element.clientWidth)).toBe(true);
  const request=page.waitForRequest("**/api/places/search");
  await dialog.getByRole("button",{name:"Spin from the wheel center"}).click();
  expect((await request).postDataJSON().cuisine).toBe("Japanese");
  await expect(dialog.getByRole("button",{name:"Spin restaurants",exact:true})).toBeVisible();
});

test("restaurant respin chooses a different place when alternatives exist",async({page})=>{
  const options=[restaurant,{...restaurant,place_id:"second-place",name:"Second Kitchen"},{...restaurant,place_id:"third-place",name:"Third Kitchen"}];
  await page.route("**/api/places/search",route=>route.fulfill({json:{restaurants:options,status:"OK"}}));
  await page.goto("/");
  await page.getByRole("combobox",{name:"City, neighborhood, or address"}).fill("Toronto");
  await page.getByRole("button",{name:"Start spinning",exact:true}).click();
  await page.getByRole("button",{name:"Spin cuisines",exact:true}).click();
  await page.getByRole("button",{name:"Spin restaurants",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Your restaurant pick"})).toBeVisible();
  const first=await page.locator(".spin-pick h2").innerText();
  await page.getByRole("button",{name:"Spin restaurants again"}).click();
  await expect(page.getByText("Your last pick is sitting this spin out.")).toBeVisible();
  await page.getByRole("button",{name:"Spin restaurants",exact:true}).click();
  await expect(page.getByRole("heading",{name:"Your restaurant pick"})).toBeVisible();
  expect(await page.locator(".spin-pick h2").innerText()).not.toBe(first);
});

test("animated wheel locks inputs, lands, and remembers optional sound",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  await page.getByRole("combobox",{name:"City, neighborhood, or address"}).fill("Toronto");
  await page.getByRole("button",{name:"Start spinning",exact:true}).click();
  await page.getByRole("button",{name:"Turn sound on"}).click();
  await page.getByRole("button",{name:"Spin cuisines",exact:true}).click();
  await expect(page.getByRole("button",{name:"Spinning…",exact:true})).toBeDisabled();
  await expect(page.getByRole("button",{name:"Spin from the wheel center"})).toBeDisabled();
  await expect(page.getByRole("button",{name:"Found your match!",exact:true})).toBeVisible({timeout:7000});
  await expect(page.getByRole("button",{name:"Spin restaurants",exact:true})).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button",{name:"Start spinning",exact:true}).click();
  await expect(page.getByRole("button",{name:"Turn sound off"})).toHaveAttribute("aria-pressed","true");
});
