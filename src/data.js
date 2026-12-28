const U = 'https://bescool.vn/wp-content/uploads/2026/12/'
const P = (slug) => `https://bescool.vn/?product=${slug}`

export const company = {
  name: 'Điện Lạnh Nam Thuận Phát',
  fullName: 'CÔNG TY TNHH CÔNG NGHỆ VÀ ĐIỆN LẠNH NAM THUẬN PHÁT',
  address: '176 Cao Lỗ, Đông Anh, Hà Nội',
  phone: '0333666502',
  phoneText: '0333.666.502',
  email: 'namthuanphat@bescool.vn',
  facebook: 'https://www.facebook.com/profile.php?id=100065509658924',
  logo: U + '41b09b05-24a4-4535-8a46-2f035c5ad2c3-1-1024x1024.png',
}

export const banners = [
  { img: U + '490313755_2789868867887787_2290564886234138157_n-e1796353365793-1024x478.jpg' },
  { img: U + '897192481_1477976471062661_700989412826756306_n-e1796353674467-1024x504.jpg' },
  { img: U + '166675305_1691975104343841_8228179809288997004_n-e1796353730303.jpg' },
  { img: U + '486081653_2768259726715368_9076061360363786547_n-e1796353624240.jpg' },
]

export const categories = [
  { id: 'cum-nong', name: 'Cụm dàn ngưng tụ', icon: 'condenser', sub: ['Dàn ngưng tụ Bescool', 'Dàn nóng công nghiệp', 'Dàn nóng kín điều hòa'] },
  { id: 'dan-ngung', name: 'Dàn ngưng tụ', icon: 'fan', sub: [] },
  { id: 'dan-bay-hoi', name: 'Dàn bay hơi', icon: 'drop', sub: ['Dàn lạnh Bescool', 'Dàn lạnh áp trần'] },
  { id: 'may-nen', name: 'Máy nén lạnh', icon: 'chip', sub: ['Bescold', 'Copeland', 'Donpos', 'Invotech', 'Điều hòa, tủ lạnh'] },
]

const p = (id, category, name, slug, img, hp, brand) => ({ id, category, name, img: U + img, url: P(slug), hp, brand })

export const products = [
  p(1, 'cum-nong', 'Cụm dàn ngưng tụ Bescold 2HP-3HP', 'cum-dan-ngung-tu-bescold-2hp-3hp', 'photo_2026-10-19_14-22-02-247x296.jpg', '2-3HP', 'Bescold'),
  p(2, 'cum-nong', 'Cụm dàn ngưng tụ Bescold 3HP đến 8HP', 'cum-dan-ngung-tu-bescool-3hp-8hp', 'photo_2026-12-04_09-12-39-247x296.jpg', '3-8HP', 'Bescold'),
  p(3, 'cum-nong', 'Cụm làm lạnh nước BESCOLD 10HP-15HP-20HP', 'cum-lam-lanh-nuoc-bescold-10hp-20hp', 'photo_2026-10-22_14-56-31-2-247x296.jpg', '10-20HP', 'Bescold'),
  p(4, 'cum-nong', 'Cụm dàn ngưng tụ DONPOS 10HP-15HP-20HP-25HP-30HP-40HP', 'cum-dan-ngung-tu-donpos-10hp-30hp', 'photo_2026-10-22_14-56-26-247x296.jpg', '10-40HP', 'Donpos'),
  p(5, 'dan-ngung', 'Dàn ngưng tụ Bescool FNH-12', 'dan-ngung-tu-bescool-fnh-12-2hp', '1779356823375_191194856841472933_5078530804205941368_0d88c08636582b95782ffeb23e441db6-247x296.jpg', '2HP', 'Bescool'),
  p(6, 'dan-ngung', 'Dàn ngưng tụ Bescool FNH-23/352', 'dan-ngung-tu-bescool-fnh-23-352-3hp', '487193379_2776041609270513_4528273150553774791_n-e1796201994833-247x296.jpg', '3HP', 'Bescool'),
  p(7, 'dan-ngung', 'Dàn ngưng tụ Bescool ML-4HP', 'dan-ngung-tu-bescool-ml-4hp', 'photo_2026-10-22_14-56-28-247x296.jpg', '4HP', 'Bescool'),
  p(8, 'dan-ngung', 'Dàn ngưng tụ Bescool ML-5HP', 'dan-ngung-tu-bescool-ml-5hp', 'photo_2026-12-02_14-28-41-247x296.jpg', '5HP', 'Bescool'),
  p(9, 'dan-bay-hoi', 'Dàn bay hơi Bescool DD-1.3/7', 'dan-bay-hoi-bescool-dd-1-3-7-2hp', '718980682_122149383194414079_8301923747167422589_n-e1796201728962-247x296.jpg', '2HP', 'Bescool'),
  p(10, 'dan-bay-hoi', 'Dàn bay hơi Bescool DD-2.8/15', 'dan-bay-hoi-bescool-dd-2-8-15', '894011186_1477998041060504_5569022952733445977_n-1-247x296.jpg', '', 'Bescool'),
  p(11, 'dan-bay-hoi', 'Dàn bay hơi Bescool DD-11.2/60', 'dan-bay-hoi-bescool-dd-11-2-60', 'photo_2026-08-20_16-35-13-e1796204595824-247x296.jpg', '', 'Bescool'),
  p(12, 'dan-bay-hoi', 'Dàn bay hơi Bescool DD-40.6/250', 'dan-bay-hoi-bescool-dd-40-6-250', 'photo_2025-01-09_11-30-10-247x296.jpg', '', 'Bescool'),
  p(13, 'may-nen', 'Máy nén lạnh Copeland 7HP – ZB48KNE – TFD -558', 'may-nen-lanh-copeland-7hp-zb48kne-tfd-558', 'photo_2026-09-26_10-16-10-247x296.jpg', '7HP', 'Copeland'),
  p(14, 'may-nen', 'Máy nén bán kín DONPOS 20HP – DS4VD-20.2E', 'may-nen-ban-kin-donpos-20hp-ds4vd-20-2e', 'photo_2025-01-09_11-46-01-247x296.jpg', '20HP', 'Donpos'),
  p(15, 'may-nen', 'Máy nén lạnh Bescold 5HP – JT1GCVDK1YK', 'may-nen-lanh-bescold-5hp-jt1gcvdk1yk', 'photo_2026-07-02_10-33-29-2-247x296.jpg', '5HP', 'Bescold'),
  p(16, 'may-nen', 'Máy nén lạnh Bescold 3HP – AVA5535EXG', 'may-nen-lanh-bescold-3hp-ava5535exg', 'photo_2026-07-09_16-20-28-2-247x296.jpg', '3HP', 'Bescold'),
]

