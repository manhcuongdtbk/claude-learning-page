import { createRoot } from 'react-dom/client';
import '@mantine/core/styles.css';
import '@mantine/carousel/styles.css';
import '@mantine/spotlight/styles.css';
import App from './App.jsx';
// Bản thử: đếm lỗi console và lỗi script ngay trong trang, để kiểm tiêu chí 1 trong khung artifact thật
window.__diag = { errors: [] };
const ce = console.error.bind(console);
console.error = (...a) => { window.__diag.errors.push(a.map(String).join(' ').slice(0, 200)); ce(...a); };
addEventListener('error', e => window.__diag.errors.push('error: ' + (e.message || (e.target && e.target.src) || 'tải file lỗi')), true);
addEventListener('securitypolicyviolation', e => window.__diag.errors.push('CSP chặn: ' + e.blockedURI));
addEventListener('unhandledrejection', e => { let r = e.reason; try { r = r && typeof r === 'object' ? JSON.stringify({ name: r.name, code: r.code, message: r.message, ...r }) : String(r); } catch (x) { r = String(r); } window.__diag.errors.push('promise: ' + String(r).slice(0, 300)); });
createRoot(document.getElementById('root')).render(<App />);
