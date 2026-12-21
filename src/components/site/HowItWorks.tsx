/** Phần "Cách thuê 3 bước" trên máy tính, nền màu đào nhạt như các trang thư viện đồ dùng. */
const STEPS = [
  {
    title: "Chọn đồ và thanh toán",
    text: "Xem đồ còn ở tủ trạm bạn, chọn số ngày thuê và trả bằng ví RentNear, ZaloPay hoặc MoMo. Tiền cọc tạm giữ, hoàn khi trả.",
    icon: (
      <path d="M8 14h32l-3 20H11zM16 14l4-6h8l4 6M20 22v6M28 22v6" />
    ),
  },
  {
    title: "Quét QR trên tủ",
    text: "Xuống sảnh tòa nhà, quét mã QR trên tủ thông minh. Ngăn có đồ của bạn tự mở, chụp ảnh lúc nhận là xong.",
    icon: (
      <path d="M10 10h10v10H10zM28 10h10v10H28zM10 28h10v10H10zM28 28h4v4h-4zM36 34v4h-4M24 10v6M24 24h-4" />
    ),
  },
  {
    title: "Dùng xong, trả lại tủ",
    text: "Bỏ đồ vào ngăn trống, chụp ảnh lúc trả. Cọc hoàn ngay vào ví, nhân viên vệ sinh đồ cho lượt sau.",
    icon: (
      <path d="M10 26a14 14 0 1 0 4-10M10 10v8h8M19 25l4 4 8-8" />
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="cach-thue" className="mt-4 hidden scroll-mt-32 bg-orange-50 lg:block">
      <div className="mx-auto max-w-6xl px-8 py-14">
        <h2 className="text-3xl font-bold text-brand-900">Thuê đồ trong 3 bước</h2>
        <p className="mt-2 text-slate-600">Lấy đồ ngay trong 5 phút, không cần hẹn ai, tủ mở 24/7.</p>
        <ol className="mt-10 grid grid-cols-3 gap-10">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <div className="flex items-center gap-3">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-sm ring-1 ring-orange-100">
                  <svg viewBox="0 0 48 48" className="size-9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {s.icon}
                  </svg>
                </span>
                <span className="font-display text-5xl font-bold text-orange-200">{i + 1}</span>
              </div>
              <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
