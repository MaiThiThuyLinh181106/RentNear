// Dữ liệu mẫu của trạm demo. Đây cũng là nguồn để seed database (scripts/seed.ts).

export type CategorySlug = "nha-cua" | "da-ngoai" | "su-kien" | "giai-tri" | "am-thuc";

export type Category = {
  slug: CategorySlug;
  name: string;
  emoji: string;
  description: string;
};

/** Phân khúc theo giá mua mới: Phổ thông dưới 1 triệu, Trung cấp 1 đến dưới 2 triệu, Cao cấp từ 2 triệu. */
export type Tier = "pho-thong" | "trung-cap" | "cao-cap";

export const TIER_LABEL: Record<Tier, string> = { "pho-thong": "Phổ thông", "trung-cap": "Trung cấp", "cao-cap": "Cao cấp" };
export type LockerSize = "S" | "M" | "L";

export type Item = {
  id: string;
  name: string;
  category: CategorySlug;
  emoji: string;
  pricePerDay: number; // VNĐ
  deposit: number; // VNĐ, tạm giữ và hoàn khi trả; lấy đúng theo bảng giá (giá mua mới × tỷ lệ cọc của phân khúc)
  retailPrice: number; // VNĐ, giá mua mới để so sánh "Thuê vs Mua"
  tier: Tier;
  lockerSize: LockerSize;
  stock: number;
  description: string;
  popular?: boolean;
  /** Ảnh minh hoạ từ Unsplash (giấy phép Unsplash: dùng miễn phí, kể cả thương mại). */
  photo: { id: string; by: string };
};

export type Station = {
  id: string;
  name: string; // tên khu chung cư
  address: string;
  spot: string; // vị trí đặt tủ trong khu
  lat: number;
  lng: number;
  households: number;
  lockerCount: number;
};

/**
 * 4 trạm tủ của bản thử nghiệm ban đầu tại Hà Nội.
 * Toạ độ là vị trí gần đúng của từng khu, đủ để tính khoảng cách và hiện trên bản đồ.
 */
export const stations: Station[] = [
  {
    id: "b1-b6",
    name: "B1–B6 Nguyễn Cơ Thạch",
    address: "Đường Nguyễn Cơ Thạch, Mỹ Đình, Nam Từ Liêm",
    spot: "Khu tiện ích chung, sảnh tòa B3",
    lat: 21.0338,
    lng: 105.7661,
    households: 3000,
    lockerCount: 40,
  },
  {
    id: "royal-city",
    name: "Royal City",
    address: "72A Nguyễn Trãi, Thượng Đình, Thanh Xuân",
    spot: "Tầng hầm B1, cạnh sảnh thang máy tòa R4",
    lat: 21.00277,
    lng: 105.81536,
    households: 4500,
    lockerCount: 40,
  },
  {
    id: "times-city",
    name: "Times City",
    address: "458 Minh Khai, Vĩnh Tuy, Hai Bà Trưng",
    spot: "Sảnh tòa T5, cạnh quầy lễ tân",
    lat: 20.9958,
    lng: 105.868,
    households: 6000,
    lockerCount: 40,
  },
  {
    id: "goldmark-city",
    name: "Goldmark City",
    address: "136 Hồ Tùng Mậu, Phú Diễn, Bắc Từ Liêm",
    spot: "Sảnh tòa Ruby 1, gần lối vào siêu thị",
    lat: 21.0419,
    lng: 105.7734,
    households: 4000,
    lockerCount: 40, // 10 ngăn S, 20 ngăn M, 10 ngăn L
  },
];

export function getStation(id: string | null | undefined) {
  return stations.find((s) => s.id === id) ?? stations[0];
}

export const MEMBERSHIP = {
  price: 99_000,
  freeRentals: 4,
  premiumDiscount: 0.2,
};

export const categories: Category[] = [
  { slug: "nha-cua", name: "Chăm sóc nhà cửa", emoji: "🧹", description: "Máy hút bụi, máy giặt thảm, máy phun rửa, bàn ủi hơi nước" },
  { slug: "da-ngoai", name: "Du lịch & Dã ngoại", emoji: "⛺", description: "Lều, bàn ghế gấp, thảm picnic, bếp nướng gấp gọn" },
  { slug: "su-kien", name: "Sự kiện", emoji: "🎉", description: "Loa kéo, micro không dây, đèn sân khấu, bàn cocktail" },
  { slug: "giai-tri", name: "Giải trí tại gia", emoji: "🎬", description: "Máy chiếu, máy chơi game, kính VR, máy ảnh" },
  { slug: "am-thuc", name: "Ẩm thực tại gia", emoji: "🍲", description: "Nồi lẩu, bếp nướng điện, máy pha cà phê, máy waffle" },
];

/** Danh mục, giá thuê, giá mua mới và tiền cọc theo bảng giá RentNear. */
export const items: Item[] = [
  // Chăm sóc nhà cửa
  { id: "may-hut-bui", name: "Máy hút bụi công suất lớn", category: "nha-cua", emoji: "🧹", pricePerDay: 250_000, deposit: 3_500_000, retailPrice: 5_000_000, tier: "cao-cap", lockerSize: "L", stock: 1, description: "Lực hút mạnh, kèm đầu hút khe và đầu hút đệm. Đã vệ sinh, thay túi lọc sau mỗi lượt.", photo: { id: "1527515637462-cff94eecc1ac", by: "No Revisions" } },
  { id: "may-giat-tham", name: "Máy giặt thảm/sofa", category: "nha-cua", emoji: "🛋️", pricePerDay: 200_000, deposit: 4_900_000, retailPrice: 7_000_000, tier: "cao-cap", lockerSize: "L", stock: 1, description: "Phun – hút giặt thảm, sofa, nệm. Kèm 1 chai dung dịch giặt mini.", photo: { id: "1686178827149-6d55c72d81df", by: "Giorgio Trovato" } },
  { id: "may-khoan", name: "Máy khoan cầm tay", category: "nha-cua", emoji: "🔩", pricePerDay: 50_000, deposit: 540_000, retailPrice: 1_800_000, tier: "trung-cap", lockerSize: "M", stock: 1, description: "Máy khoan pin kèm bộ mũi khoan tường, gỗ, sắt.", photo: { id: "1504148455328-c376907d081c", by: "Quilia" } },
  { id: "thang-gap", name: "Thang gấp nhôm 5 bậc", category: "nha-cua", emoji: "🪜", pricePerDay: 40_000, deposit: 450_000, retailPrice: 1_500_000, tier: "trung-cap", lockerSize: "L", stock: 1, description: "Thang nhôm gấp gọn, chịu tải 150kg.", photo: { id: "1549030782-4935f80baeb6", by: "Jilbert Ebrahimi" } },
  { id: "may-phun-rua", name: "Máy phun rửa áp lực mini", category: "nha-cua", emoji: "🚿", pricePerDay: 200_000, deposit: 2_450_000, retailPrice: 3_500_000, tier: "cao-cap", lockerSize: "L", stock: 1, description: "Rửa xe máy, ban công, sân phơi. Kèm vòi 5m và đầu phun đổi tia.", photo: { id: "1782235869457-069673be2dc3", by: "Anastase Maragos" } },
  { id: "ban-ui-hoi-nuoc", name: "Bàn ủi hơi nước đứng", category: "nha-cua", emoji: "👔", pricePerDay: 120_000, deposit: 1_750_000, retailPrice: 2_500_000, tier: "cao-cap", lockerSize: "L", stock: 1, description: "Là phẳng áo sơ mi, váy, rèm cửa mà không cần bàn là. Bình nước 1,5 lít.", photo: { id: "1518168334734-591c8bfc5445", by: "Volha Flaxeco" } },
  { id: "may-lau-kinh", name: "Máy lau kính/vệ sinh cửa kính", category: "nha-cua", emoji: "🪟", pricePerDay: 100_000, deposit: 1_400_000, retailPrice: 2_000_000, tier: "cao-cap", lockerSize: "S", stock: 1, description: "Hút sạch nước sau khi lau, kính không để lại vệt. Kèm bình xịt và khăn lau.", photo: { id: "1763026227930-ec2c91d4e7f2", by: "Josh Marty" } },

  // Du lịch & Dã ngoại
  { id: "leu-4-nguoi", name: "Lều cắm trại 4 người", category: "da-ngoai", emoji: "⛺", pricePerDay: 300_000, deposit: 1_750_000, retailPrice: 2_500_000, tier: "cao-cap", lockerSize: "M", stock: 2, description: "Lều 2 lớp chống mưa, dựng trong 5 phút. Đã giặt sấy sau mỗi lượt.", popular: true, photo: { id: "1624923686627-514dd5e57bae", by: "Triston Dunn" } },
  { id: "ban-ghe-gap", name: "Bộ bàn + 4 ghế gấp", category: "da-ngoai", emoji: "🪑", pricePerDay: 180_000, deposit: 540_000, retailPrice: 1_800_000, tier: "trung-cap", lockerSize: "L", stock: 1, description: "Khung nhôm nhẹ, có túi đựng.", photo: { id: "1742360137819-1d9f7bbc3ee1", by: "david aznar" } },
  { id: "vali", name: "Vali kéo 24 inch", category: "da-ngoai", emoji: "🧳", pricePerDay: 70_000, deposit: 540_000, retailPrice: 1_800_000, tier: "trung-cap", lockerSize: "L", stock: 1, description: "Vali nhựa PC, khóa số TSA.", photo: { id: "1670888664952-efff442ec0d2", by: "American Green Travel" } },
  { id: "tui-ngu", name: "Túi ngủ", category: "da-ngoai", emoji: "🛌", pricePerDay: 60_000, deposit: 120_000, retailPrice: 600_000, tier: "pho-thong", lockerSize: "M", stock: 2, description: "Túi ngủ dùng ở 10–20°C, đã giặt sạch.", photo: { id: "1558477280-1bfed08ea5db", by: "Felix M. Dorn" } },
  { id: "tham-picnic", name: "Thảm picnic/thảm trải dã ngoại", category: "da-ngoai", emoji: "🧺", pricePerDay: 40_000, deposit: 300_000, retailPrice: 1_000_000, tier: "trung-cap", lockerSize: "M", stock: 1, description: "Thảm 2 x 2m, mặt dưới chống thấm, gấp gọn có quai xách.", photo: { id: "1565077394769-26396296628a", by: "Ben Moreland" } },
  { id: "bep-nuong-da-ngoai", name: "Bếp nướng dã ngoại gấp gọn", category: "da-ngoai", emoji: "🔥", pricePerDay: 110_000, deposit: 450_000, retailPrice: 1_500_000, tier: "trung-cap", lockerSize: "M", stock: 1, description: "Bếp than gấp gọn kèm vỉ nướng và kẹp gắp. Đã cọ rửa sau mỗi lượt.", photo: { id: "1680765195080-03dd01931cac", by: "Ian Taylor" } },
  { id: "den-cam-trai", name: "Đèn cắm trại sạc pin", category: "da-ngoai", emoji: "🏮", pricePerDay: 60_000, deposit: 140_000, retailPrice: 700_000, tier: "pho-thong", lockerSize: "S", stock: 1, description: "Đèn LED 3 chế độ sáng, sạc qua cổng USB, dùng 8–10 giờ.", photo: { id: "1503469519549-4415016d57a3", by: "Matthew Brodeur" } },

  // Sự kiện
  { id: "loa-keo", name: "Loa kéo + 2 micro", category: "su-kien", emoji: "🔊", pricePerDay: 300_000, deposit: 4_200_000, retailPrice: 6_000_000, tier: "cao-cap", lockerSize: "L", stock: 1, description: "Loa kéo bluetooth, pin 6 giờ, kèm 2 micro không dây.", popular: true, photo: { id: "1608043152269-423dbba4e7e1", by: "Nejc Soklič" } },
  { id: "den-trang-tri", name: "Bộ đèn trang trí tiệc", category: "su-kien", emoji: "✨", pricePerDay: 120_000, deposit: 450_000, retailPrice: 1_500_000, tier: "trung-cap", lockerSize: "S", stock: 1, description: "Dây đèn LED 10m và bóng đèn đổi màu.", photo: { id: "1573757747798-62adbde0f981", by: "Thalia Ruiz" } },
  { id: "may-bong-bong", name: "Máy tạo bong bóng", category: "su-kien", emoji: "🫧", pricePerDay: 50_000, deposit: 360_000, retailPrice: 1_200_000, tier: "trung-cap", lockerSize: "M", stock: 1, description: "Kèm 1 lít dung dịch, phù hợp sinh nhật trẻ em.", photo: { id: "1775339651626-8b0ca44064fa", by: "Bee" } },
  { id: "den-san-khau", name: "Đèn sân khấu LED mini", category: "su-kien", emoji: "💡", pricePerDay: 180_000, deposit: 450_000, retailPrice: 1_500_000, tier: "trung-cap", lockerSize: "S", stock: 1, description: "Đèn đổi màu theo nhạc, kèm chân kẹp và điều khiển từ xa.", photo: { id: "1542732351-fa2c82b0c746", by: "Wai Siew" } },
  { id: "ban-cocktail", name: "Bàn cocktail gấp gọn", category: "su-kien", emoji: "🍸", pricePerDay: 100_000, deposit: 450_000, retailPrice: 1_500_000, tier: "trung-cap", lockerSize: "L", stock: 1, description: "Bàn đứng cao 1,1m, mặt tròn 60cm, kèm khăn trải bàn.", photo: { id: "1783180067665-71dad6407f13", by: "Ian Edokov" } },
  { id: "micro-khong-day", name: "Micro không dây đôi", category: "su-kien", emoji: "🎤", pricePerDay: 150_000, deposit: 2_100_000, retailPrice: 3_000_000, tier: "cao-cap", lockerSize: "S", stock: 1, description: "Bộ 2 micro kèm đầu thu, cắm được vào loa kéo hoặc amply.", photo: { id: "1563838555226-7424debcad79", by: "Jackson Schaal" } },

  // Giải trí tại gia
  { id: "may-chieu", name: "Máy chiếu mini Full HD", category: "giai-tri", emoji: "📽️", pricePerDay: 250_000, deposit: 4_900_000, retailPrice: 7_000_000, tier: "cao-cap", lockerSize: "M", stock: 2, description: "Máy chiếu Full HD, kèm cáp HDMI và điều khiển. Thuê thêm màn chiếu di động để xem rõ hơn.", popular: true, photo: { id: "1535016120720-40c646be5580", by: "Alex Litvin" } },
  { id: "may-choi-game", name: "Máy chơi game + 2 tay cầm", category: "giai-tri", emoji: "🎮", pricePerDay: 350_000, deposit: 8_400_000, retailPrice: 12_000_000, tier: "cao-cap", lockerSize: "M", stock: 1, description: "Máy chơi game console, cài sẵn game nhiều người chơi.", photo: { id: "1607853202273-797f1c22a38e", by: "Martin Katler" } },
  { id: "board-game", name: "Board game nhóm", category: "giai-tri", emoji: "🎲", pricePerDay: 30_000, deposit: 120_000, retailPrice: 600_000, tier: "pho-thong", lockerSize: "S", stock: 2, description: "Ma sói, Uno, Cờ tỷ phú… chọn 1 hộp khi nhận.", photo: { id: "1629760946220-5693ee4c46ac", by: "Nik Korba" } },
  { id: "may-anh", name: "Máy ảnh mirrorless", category: "giai-tri", emoji: "📷", pricePerDay: 350_000, deposit: 14_000_000, retailPrice: 20_000_000, tier: "cao-cap", lockerSize: "S", stock: 1, description: "Kèm ống kit, 1 pin dự phòng và thẻ nhớ 64GB.", photo: { id: "1516035069371-29a1b244cc32", by: "Conor Luddy" } },
  { id: "man-chieu", name: "Màn chiếu di động", category: "giai-tri", emoji: "🖼️", pricePerDay: 150_000, deposit: 450_000, retailPrice: 1_500_000, tier: "trung-cap", lockerSize: "L", stock: 1, description: "Màn 100 inch có chân đứng, dựng trong 2 phút.", photo: { id: "1788145687063-7a37303015de", by: "Marko Sun" } },
  { id: "micro-karaoke", name: "Micro karaoke Bluetooth", category: "giai-tri", emoji: "🎙️", pricePerDay: 120_000, deposit: 450_000, retailPrice: 1_500_000, tier: "trung-cap", lockerSize: "S", stock: 1, description: "Micro có loa sẵn, kết nối điện thoại để hát karaoke.", photo: { id: "1507676184212-d03ab07a01bf", by: "Brunxs" } },
  { id: "kinh-vr", name: "Kính thực tế ảo VR", category: "giai-tri", emoji: "🥽", pricePerDay: 350_000, deposit: 5_600_000, retailPrice: 8_000_000, tier: "cao-cap", lockerSize: "S", stock: 1, description: "Kính VR kèm 2 tay cầm, cài sẵn game và phim 360 độ.", photo: { id: "1622979135225-d2ba269cf1ac", by: "Remy Gieling" } },

  // Ẩm thực tại gia
  { id: "noi-lau", name: "Nồi lẩu điện 2 ngăn", category: "am-thuc", emoji: "🍲", pricePerDay: 75_000, deposit: 500_000, retailPrice: 1_500_000, tier: "trung-cap", lockerSize: "M", stock: 2, description: "Nồi lẩu uyên ương 5 lít, 6–8 người ăn. Đã rửa và khử khuẩn.", popular: true, photo: { id: "1784429611794-aecb6ebaef48", by: "Leongsan" } },
  { id: "bep-nuong", name: "Bếp nướng điện không khói", category: "am-thuc", emoji: "🥩", pricePerDay: 75_000, deposit: 540_000, retailPrice: 1_800_000, tier: "trung-cap", lockerSize: "M", stock: 2, description: "Mặt nướng chống dính, khay hứng mỡ tháo rời.", photo: { id: "1680206893968-01fe5583f6b5", by: "BRALRO" } },
  { id: "may-lam-kem", name: "Máy làm kem/bánh", category: "am-thuc", emoji: "🍦", pricePerDay: 150_000, deposit: 1_400_000, retailPrice: 2_000_000, tier: "cao-cap", lockerSize: "M", stock: 1, description: "Làm kem trong 30 phút. Kèm công thức.", photo: { id: "1629385738750-5617b763a80b", by: "Courtney Cook" } },
  { id: "may-pha-ca-phe", name: "Máy pha cà phê gia đình", category: "am-thuc", emoji: "☕", pricePerDay: 250_000, deposit: 3_500_000, retailPrice: 5_000_000, tier: "cao-cap", lockerSize: "M", stock: 1, description: "Máy pha espresso có vòi đánh sữa. Kèm 1 gói cà phê dùng thử.", photo: { id: "1579533555864-545dcdff5a43", by: "Louis Hansel" } },
  { id: "may-waffle", name: "Máy làm bánh waffle", category: "am-thuc", emoji: "🧇", pricePerDay: 90_000, deposit: 360_000, retailPrice: 1_200_000, tier: "trung-cap", lockerSize: "M", stock: 1, description: "Khuôn chống dính làm 2 bánh một lần, chín trong 5 phút.", photo: { id: "1572336124661-f84d79b15136", by: "Alexandre Boucey" } },
  { id: "noi-ap-suat", name: "Nồi áp suất điện", category: "am-thuc", emoji: "🥘", pricePerDay: 120_000, deposit: 550_000, retailPrice: 1_800_000, tier: "trung-cap", lockerSize: "M", stock: 1, description: "Nồi 6 lít, hầm xương, nấu cháo nhanh. Đã rửa và khử khuẩn.", photo: { id: "1569641092045-f6ec23879aef", by: "J. Brouwer" } },
  { id: "may-bong-ngo", name: "Máy làm bỏng ngô mini", category: "am-thuc", emoji: "🍿", pricePerDay: 70_000, deposit: 160_000, retailPrice: 800_000, tier: "pho-thong", lockerSize: "M", stock: 1, description: "Nổ bỏng bằng hơi nóng, không cần dầu. Kèm 500g ngô.", photo: { id: "1695728167331-2dbcd4003602", by: "Alex Kalligas" } },
];

/** Combo theo bảng deal của RentNear: giá combo mỗi ngày và tiền cọc lấy đúng như bảng. */
export type Combo = {
  id: string;
  name: string;
  category: CategorySlug;
  itemIds: string[];
  /** Giá thuê cả combo mỗi ngày (VNĐ). */
  pricePerDay: number;
  /** Tiền cọc cả combo (VNĐ) = tổng giá mua mới × tỷ lệ cọc. */
  deposit: number;
  tagline: string;
};

export const combos: Combo[] = [
  // Du lịch & Dã ngoại
  { id: "tham-den", name: "Thảm picnic + đèn cắm trại", category: "da-ngoai", itemIds: ["tham-picnic", "den-cam-trai"], pricePerDay: 250_000, deposit: 510_000, tagline: "Ngồi chơi công viên tới tối" },
  { id: "tham-ban-ghe", name: "Thảm picnic + bàn ghế gấp", category: "da-ngoai", itemIds: ["tham-picnic", "ban-ghe-gap"], pricePerDay: 340_000, deposit: 1_960_000, tagline: "Dã ngoại cả nhà có chỗ ngồi" },
  { id: "leu-tui-ngu", name: "Lều 4 người + túi ngủ", category: "da-ngoai", itemIds: ["leu-4-nguoi", "tui-ngu"], pricePerDay: 320_000, deposit: 2_170_000, tagline: "Cắm trại qua đêm" },
  { id: "bep-ban-ghe", name: "Bếp nướng + bàn ghế gấp", category: "da-ngoai", itemIds: ["bep-nuong-da-ngoai", "ban-ghe-gap"], pricePerDay: 290_000, deposit: 2_310_000, tagline: "Tiệc nướng ngoài trời" },
  { id: "picnic-day-du", name: "Picnic đầy đủ: thảm + bàn ghế + đèn", category: "da-ngoai", itemIds: ["tham-picnic", "ban-ghe-gap", "den-cam-trai"], pricePerDay: 330_000, deposit: 2_800_000, tagline: "Đi chơi không cần mua đồ" },

  // Sự kiện
  { id: "loa-micro", name: "Loa kéo + micro không dây đôi", category: "su-kien", itemIds: ["loa-keo", "micro-khong-day"], pricePerDay: 400_000, deposit: 6_300_000, tagline: "Văn nghệ, hát hò cả nhóm" },
  { id: "loa-den", name: "Loa kéo + đèn trang trí", category: "su-kien", itemIds: ["loa-keo", "den-trang-tri"], pricePerDay: 350_000, deposit: 5_250_000, tagline: "Tiệc sinh nhật tại nhà" },
  { id: "den-bong-bong", name: "Đèn sân khấu + máy tạo bong bóng", category: "su-kien", itemIds: ["den-san-khau", "may-bong-bong"], pricePerDay: 200_000, deposit: 1_890_000, tagline: "Tiệc trẻ em thêm vui" },
  { id: "cocktail-den", name: "Bàn cocktail + đèn trang trí", category: "su-kien", itemIds: ["ban-cocktail", "den-trang-tri"], pricePerDay: 215_000, deposit: 2_100_000, tagline: "Tiệc đứng nhỏ, gọn" },

  // Giải trí tại gia
  { id: "game-chieu", name: "Máy chơi game + máy chiếu", category: "giai-tri", itemIds: ["may-choi-game", "may-chieu"], pricePerDay: 500_000, deposit: 13_300_000, tagline: "Chơi game trên màn lớn" },
  { id: "boardgame-karaoke", name: "Board game + micro karaoke", category: "giai-tri", itemIds: ["board-game", "micro-karaoke"], pricePerDay: 140_000, deposit: 1_470_000, tagline: "Tụ tập bạn bè cuối tuần" },
  { id: "chieu-man", name: "Máy chiếu + màn chiếu", category: "giai-tri", itemIds: ["may-chieu", "man-chieu"], pricePerDay: 350_000, deposit: 5_950_000, tagline: "Rạp phim tại nhà" },

  // Ẩm thực tại gia
  { id: "lau-nuong", name: "Nồi lẩu + bếp nướng điện", category: "am-thuc", itemIds: ["noi-lau", "bep-nuong"], pricePerDay: 195_000, deposit: 2_310_000, tagline: "Lẩu nướng cả nhà" },
  { id: "waffle-kem", name: "Máy waffle + máy làm kem/bánh", category: "am-thuc", itemIds: ["may-waffle", "may-lam-kem"], pricePerDay: 210_000, deposit: 2_240_000, tagline: "Buổi chiều làm bánh, làm kem" },
  { id: "lau-ap-suat", name: "Nồi lẩu + nồi áp suất", category: "am-thuc", itemIds: ["noi-lau", "noi-ap-suat"], pricePerDay: 180_000, deposit: 2_310_000, tagline: "Nấu tiệc ngày lễ" },
  { id: "cafe-waffle", name: "Máy pha cà phê + máy waffle", category: "am-thuc", itemIds: ["may-pha-ca-phe", "may-waffle"], pricePerDay: 300_000, deposit: 4_340_000, tagline: "Bữa sáng kiểu quán cà phê" },
];

/** Tổng giá thuê lẻ mỗi ngày của các món trong combo. */
export function comboFullPrice(combo: Combo) {
  return combo.itemIds.reduce((sum, id) => sum + (getItem(id)?.pricePerDay ?? 0), 0);
}

/** Phần trăm tiết kiệm so với thuê lẻ, làm tròn 1 chữ số thập phân. */
export function comboSaving(combo: Combo) {
  const full = comboFullPrice(combo);
  return full > 0 ? Math.round((1 - combo.pricePerDay / full) * 1000) / 10 : 0;
}

/** Combo rẻ hơn thuê lẻ: số liệu mẫu chỉ cho khách chọn những combo này (combo đắt hơn thì khách thuê lẻ). */
export const cheaperCombos: Combo[] = combos.filter((c) => comboSaving(c) > 0);

export function getItem(id: string) {
  return items.find((i) => i.id === id);
}

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function itemsByCategory(slug: CategorySlug) {
  return items.filter((i) => i.category === slug);
}

export function formatVND(amount: number) {
  return amount.toLocaleString("vi-VN") + "đ";
}

/** Số lần thuê để bằng tiền mua mới. */
export function rentalsToBreakEven(item: Item) {
  return Math.ceil(item.retailPrice / item.pricePerDay);
}

/** Link ảnh Unsplash của món đồ, cắt vuông hoặc theo tỉ lệ, kích thước tính theo px. */
export function itemPhotoUrl(item: Item, width = 400, height = width) {
  return `https://images.unsplash.com/photo-${item.photo.id}?w=${width}&h=${height}&fit=crop&auto=format&q=70`;
}
