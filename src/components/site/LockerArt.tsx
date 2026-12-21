/**
 * Tranh vẽ nét mảnh: tủ thông minh RentNear ở sảnh chung cư, một ngăn đang mở có món đồ.
 * Vẽ bằng SVG để sắc nét ở mọi cỡ, màu theo bảng màu cyan của web.
 */
export function LockerArt({ className = "" }: { className?: string }) {
  const doors: { x: number; y: number; w: number; h: number }[] = [];
  // 3 cột ngăn: nhỏ, vừa, lớn
  const cols = [
    { x: 60, w: 70, rows: [44, 44, 44, 44, 44] },
    { x: 214, w: 86, rows: [72, 72, 72] },
    { x: 306, w: 86, rows: [112, 112] },
  ];
  for (const c of cols) {
    let y = 64;
    for (const h of c.rows) {
      doors.push({ x: c.x, y, w: c.w, h: h - 6 });
      y += h;
    }
  }
  return (
    <svg viewBox="0 0 460 360" fill="none" className={className} role="img" aria-label="Tủ thông minh RentNear ở sảnh chung cư">
      {/* sàn và bóng */}
      <ellipse cx="230" cy="318" rx="200" ry="14" fill="#cffafe" />
      <path d="M20 318h420" stroke="#0e7490" strokeWidth="2" strokeLinecap="round" />
      {/* thân tủ */}
      <rect x="48" y="40" width="356" height="272" rx="14" fill="#fff" stroke="#0e7490" strokeWidth="2.5" />
      <rect x="48" y="40" width="356" height="18" rx="9" fill="#06b6d4" />
      <text x="226" y="53" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff" fontFamily="var(--font-be-vietnam), sans-serif" letterSpacing="2">
        RENTNEAR
      </text>
      {/* màn hình + mã QR */}
      <rect x="140" y="72" width="66" height="96" rx="8" fill="#ecfeff" stroke="#0e7490" strokeWidth="2" />
      <rect x="152" y="86" width="42" height="42" rx="4" fill="#fff" stroke="#0e7490" strokeWidth="1.5" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => ((r + c) % 2 === 0 ? <rect key={`${r}${c}`} x={157 + c * 11} y={91 + r * 11} width="9" height="9" rx="1.5" fill="#0e7490" /> : null)),
      )}
      <rect x="152" y="138" width="42" height="7" rx="3.5" fill="#67e8f9" />
      <rect x="160" y="152" width="26" height="6" rx="3" fill="#a5f3fc" />
      <rect x="140" y="176" width="66" height="128" rx="6" stroke="#0e7490" strokeWidth="1.5" strokeDasharray="4 4" />
      {/* các ngăn tủ */}
      {doors.map((d, i) => (
        <g key={i}>
          <rect x={d.x} y={d.y} width={d.w} height={d.h} rx="5" fill={i === 5 ? "#ecfeff" : "#fff"} stroke="#0e7490" strokeWidth="1.8" />
          <circle cx={d.x + d.w - 10} cy={d.y + d.h / 2} r="2.5" fill="#0e7490" />
        </g>
      ))}
      {/* ngăn đang mở có món đồ (hộp quà) và dấu tích "đã mở" */}
      <rect x="233" y="80" width="46" height="36" rx="4" fill="#fcd34d" stroke="#0e7490" strokeWidth="1.8" />
      <path d="M256 80v36M233 96h46" stroke="#0e7490" strokeWidth="1.8" />
      <circle cx="300" cy="64" r="13" fill="#22c55e" stroke="#fff" strokeWidth="3" />
      <path d="M294 64l4 4 8-8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* đèn báo xanh */}
      <circle cx="390" cy="300" r="4" fill="#22c55e" />
      {/* cây trang trí bên cạnh */}
      <path d="M424 312c0-30 0-52 6-70" stroke="#0e7490" strokeWidth="2" strokeLinecap="round" />
      <path d="M430 262c10-8 18-6 22-2-6 8-14 10-22 2zM427 282c-10-8-18-6-22-2 6 8 14 10 22 2zM432 244c6-10 14-12 18-10-3 9-10 13-18 10z" fill="#a5f3fc" stroke="#0e7490" strokeWidth="1.6" />
      <path d="M412 312h28l-4-22h-20z" fill="#fff" stroke="#0e7490" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
