// Regenerates screenshots for rollback, account/billing and members/agency pages from the dashboard's mock mode.
// Run from an embra-dashboard checkout: VITE_MOCK=1 npx vite dev --port 5199 --strictPort
// then: node <this file> <embra-docs>/src/assets/screens [base-url]
import { chromium } from 'playwright';
const out = process.argv[2];
const B = process.argv[3] || 'http://localhost:5199';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
const settle = () => p.waitForTimeout(600);

// Rollback: the "Lịch sử & khôi phục" rail on a live environment.
await p.goto(B + '/p/prj_demo/e/env_prod?scenario=live');
const rail = p.getByRole('region', { name: /Lịch sử & khôi phục/ }).first();
await rail.waitFor();
await settle();
await rail.screenshot({ path: out + '/rollback-rail.png' });

// Restore: the "Khôi phục dữ liệu…" dialog with the restorable window.
// The mock restore window is fixed in October 2026; pin the clock inside it so the dialog reads like a real restore.
await p.clock.setFixedTime(new Date('2026-10-11T09:00:00Z'));
await p.goto(B + '/p/prj_demo/e/env_prod?scenario=recovery');
await p.getByRole('button', { name: /Khôi phục dữ liệu/ }).first().click();
await p.getByLabel(/Mốc khôi phục/).fill('2026-10-10T10:00');
await p.getByRole('dialog').first().getByRole('heading').first().click();
await settle();
await p.getByRole('dialog').first().screenshot({ path: out + '/rollback-restore.png' });

// Billing: the pool plan checkout (sold to new workspaces since 17/11).
await p.goto(B + '/billing?billing=pool-only');
await p.getByRole('heading', { name: 'Gói pool', exact: true }).waitFor();
await settle();
await p.locator('section').filter({ has: p.getByRole('heading', { name: 'Gói pool', exact: true }) }).last().screenshot({ path: out + '/tai-khoan-chon-goi.png' });

// Members: invite form and member list.
await p.goto(B + '/p/prj_demo/e/env_prod?view=settings&section=members');
await p.getByRole('button', { name: 'Mời', exact: true }).waitFor();
await settle();
await p.locator('section, div').filter({ has: p.getByRole('heading', { name: 'Mời thêm người' }) }).filter({ has: p.getByRole('heading', { name: 'Thành viên' }) }).last().screenshot({ path: out + '/thanh-vien-moi.png' });

// Agency account page.
await p.goto(B + '/agency?billing=partner');
await settle();
// agency page not captured: mock shows the partner discount, which is not public
await b.close();
