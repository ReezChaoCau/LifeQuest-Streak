# AI Spin-off Kinh Doanh & Truyền Thông notes

> Source: https://docs.google.com/document/d/1yPZ374panby-K-qKj-dIwnEcWdvKAwHqW6XBrTC8Z10

**MÔ HÌNH KINH DOANH:** Biến streak thành động lực doanh thu

1. **Ai trả tiền, gói và giá:** (Ai dùng, ai trả tiền, trả bao nhiêu) \*cần double check

**Goals:** Tăng retention, tăng tỷ lệ chuyển đổi Free → Paid và tạo doanh thu định kỳ.

Side Note: LifeQuest đã có sẵn/ cân nhắc các nguồn thu:

- Freemium: gói miễn phí.  
- LifeQuest Plus: 49.000đ/tháng hoặc 399.000đ/năm.  
- Gold/Cosmetic: 19.000–59.000đ/gói.  
- B2B: 25.000đ/người/tháng cho các nhóm học tập, CLB, lớp kỹ năng.

**Core nguyên tắc:** Free users có thể xây dựng streak và tận hưởng thành tựu; Plus users có thể cá nhân hóa trải nghiệm; Gold users có thể thể hiện đẳng cấp và sở hữu những phần thưởng hiếm; B2B users có thể cùng nhau xây dựng thành tựu cộng đồng. (mỗi gói trả lời một nhu cầu khác nhau, chứ không đơn thuần là gói cao hơn thì nhận được nhiều vật phẩm hơn)

**Chi tiết features của từng gói:**

	**Freemium:** 

- Theo dõi streak hiện tại và lịch sử.  
- Nhận XP và basic badges tại các milestone.  
- Sử dụng default interface theme (original black & gold).  
- Nhận basic achievement cards để chia sẻ.  
  **LifeQuest Plus:**   
- Custom Interface Themes (Dark, Light, Blue & White, Pink & Purple)

Mình không cần create một gói subscription mới, thay vào đó cần biến streak thành lý do khiến người dùng muốn nâng cấp các gói đã tồn tại.

**Idea 1: Streak-based Premium Rewards:** Người dùng nhận được những quyền lợi đặc biệt khi duy trì streak, trong đó một số phần thưởng chỉ dành cho LifeQuest Plus hoặc Gold.

- Free users: nhận badge, XP, vật phẩm cơ bản khi đạt các mốc streak.  
- Plus users: nhận thêm exclusive badge, giao diện streak độc quyền, hiệu ứng animation, vật phẩm hiếm hoặc khả năng tùy chỉnh hồ sơ thành tích, option thay đổi theme giao diện.  
- Gold users: something even more special.  
- B2B users: something related to their community (vd: nếu cả community cùng hoàn thành một mốc streak thì sẽ đồng loạt nhận được một skin/ vật phẩm đặc biệt)  
  **Why/ Logic:** Người dùng đã đầu tư thời gian xây dựng streak, nên có thêm động lực nâng cấp để cá nhân hóa và thể hiện thành tựu của mình. (Note: không khóa những cơ chế bảo vệ streak cơ bản sau paywall. Freemium users vẫn phải có khả năng duy trì streak công bằng.)

2. **Doanh thu dự kiến 3-6 tháng (công thức):** (tính từ dữ liệu của dự án)   
     
   **$Revenue=({N}_{Plus}\times 49k)+({N}_{Gold}\times P)+({N}_{B2B}\times 25k)$**  
- ${N}_{Plus}$: số lượt đăng ký Plus trả phí mỗi tháng.  
- ${N}_{Gold}$: số lượt mua cosmetic.  
- $P$: giá trị trung bình mỗi giao dịch Gold.  
- ${N}_{B2B}$: số seat B2B trả phí mỗi tháng.

3 trường hợp giả định:

- Conservative:  
- Base:  
- Optimistic:

3. **Chi phí trên mỗi người dùng:** (tính từ dữ liệu của dự án)   
   Theo brief, chi phí hiện tại bao gồm Supabase, Vercel, AI API, email và chi phí quảng cáo. Có thể bổ sung chi phí phát sinh cho hệ thống streak, lưu lịch sử, thông báo và thiết kế vật phẩm.

4. **Điểm hòa vốn/ câu hỏi kinh doanh:** (Người chơi trả bao nhiêu cho 1 “lá chắn streak”/ tháng? Streak dài có tăng LTV đủ để bù chi phí nhắc (nếu có) không?)  
   

**CẠNH TRANH & LỢI THẾ:**  
So sánh với 2-3 giải pháp thay thế thật theo các tiêu chí người dùng quan tâm. Nêu vì sao làm trên sản phẩm gốc có lợi hơn làm sản phẩm mới.

# 3\. CẠNH TRANH & LỢI THẾ – Vì sao phải duy trì streak trên LifeQuest?

Tớ nghĩ đây là phần có thể tạo được sự khác biệt lớn trong pitch deck nếu đội xây dựng được một lập luận tốt.

Một điều cần nhớ: **đối thủ của LifeQuest không chỉ là những app gamification khác, mà còn là những cách người dùng đang sử dụng để theo dõi thói quen hiện tại.**

## 3.1. Đối thủ nên đưa vào bảng so sánh

Tớ đề xuất 3 đối thủ/giải pháp thay thế:

**1\. Habitica**

Ứng dụng biến nhiệm vụ và thói quen thành RPG game. Đây là đối thủ gần nhất về cơ chế gamification, nhiệm vụ và phần thưởng.

Điểm cần cạnh tranh: khả năng duy trì động lực và trải nghiệm RPG.

**2\. Finch**

Ứng dụng self-care với thú cưng ảo phát triển dựa trên những hoạt động chăm sóc bản thân.

Điểm cần cạnh tranh: emotional attachment, cảm giác đồng hành và phần thưởng.

**3\. TickTick**

Ứng dụng quản lý công việc và thói quen, có tính năng theo dõi thói quen và thống kê tiến độ.

Điểm cần cạnh tranh: sự tiện lợi và khả năng theo dõi tiến độ.

## 3.2. Bảng so sánh đề xuất cho pitch deck

Theo template trang 14, bảng cần có 3 tiêu chí, giá và lợi thế khi phát triển trên sản phẩm gốc.

Tớ đề xuất các tiêu chí tập trung trực tiếp vào nhu cầu người dùng:

| Tiêu chí | LifeQuest (đề xuất) | Habitica | Finch | TickTick |
| ----- | ----- | ----- | ----- | ----- |
| Streak milestone & rewards | Có | Gamified rewards | Pet growth | Habit tracking |
| RPG & collectible system | Có | Có | Có | Hạn chế |
| Social accountability | Squad | Party & guild | Hạn chế | Hạn chế |
| Giá | Freemium | Freemium | Freemium | Freemium |

*Lưu ý: Đây là bảng định hướng so sánh tính năng, không phải kết quả kiểm chứng đầy đủ. Cần đối chiếu phiên bản và gói giá hiện hành của từng app trước khi đưa vào slide chính thức.*

## 3.3. Lợi thế cạnh tranh thực sự của LifeQuest

Tớ không nghĩ nên chỉ nói LifeQuest có streak, vì các đối thủ đều có những cơ chế tạo động lực và theo dõi tiến độ riêng.

Thay vào đó, có thể xây dựng 3 lợi thế:

**1\. Integrated RPG Streak Ecosystem**

Streak không tồn tại độc lập mà liên kết với XP, level, quest, vật phẩm và nhân vật trong LifeQuest.

Người dùng không chỉ nhìn thấy số ngày liên tục, mà còn nhìn thấy sự phát triển của nhân vật và tiến trình trong game.

**2\. Flexible & Sustainable Streak**

Tập trung vào việc giúp người dùng duy trì thói quen lâu dài, thay vì tạo áp lực phải hoàn thành mọi thứ một cách hoàn hảo.

Ví dụ:

* Cảnh báo trước khi streak kết thúc.  
* Milestone rewards tạo động lực.  
* Recovery mechanism giúp người dùng quay lại sau khi gián đoạn.

Điểm này đặc biệt quan trọng vì mục tiêu của đề là kéo dài chuỗi hoạt động, không phải đơn thuần tạo ra nhiều streak ngắn.

**3\. Cross-activity & Community-based Streak**

LifeQuest hướng tới việc biến nhiều hoạt động đời sống thành quest và tiến trình RPG, đồng thời có thể kết nối streak cá nhân với streak nhóm.

Đây là cơ hội tạo sự khác biệt về trải nghiệm và mở rộng B2B.

## 3.4. Vì sao phát triển trên LifeQuest thay vì tạo app mới?

Đây là câu hỏi bắt buộc cần trả lời theo template.

Tớ đề xuất 4 luận điểm:

* **Existing user base:** LifeQuest đã có 4.200 tài khoản đăng ký và 1.150 MAU, có thể thử nghiệm ngay trên người dùng hiện tại.  
* **Existing infrastructure:** Đã có quest, XP, level, reward và hệ thống tài khoản; không cần xây lại toàn bộ.  
* **Lower acquisition cost:** Có thể cross-sell cho người dùng hiện tại thay vì phải chi tiền để thu hút người dùng từ đầu.  
* **Product synergy:** Streak trở thành một phần tự nhiên trong trải nghiệm RPG, tạo sự gắn kết giữa các tính năng.

**RA MẮT & TRUYỀN THÔNG:** 

1. **Thông điệp:** 

**Make Every Streak Count with LifeQuest.** Mỗi ngày bạn quay lại, bạn không chỉ hoàn thành một nhiệm vụ, bạn đang xây dựng một phiên bản tốt hơn của chính mình.  
Campaign core concept: Biến những thói quen nhỏ thành những chiến thắng lớn.  
**Why?** “Make” nhấn mạnh hành động chủ động, “Every” mỗi ngày đều có giá trị, kể cả những bước tiến nhỏ, “Streak” từ khóa trung tâm, gắn trực tiếp với đề bài, “Count” mỗi ngày đóng góp vào một thành tựu lớn hơn.  
Thông điệp xuyên suốt toàn bộ campaign, từ video quảng cáo, social media, booth trải nghiệm đến những achievement cards được người dùng chia sẻ.

**\*Câu hỏi truyền thông No.1:** Làm sao biến khoảnh khắc đạt milestone thành nội dung người dùng tự chia sẻ?

1. **Shareable Achievement Cards:**   
   Mỗi milestone sẽ tạo một tấm achievement card riêng, có:  
- Số ngày streak.  
- Tên danh hiệu.  
- Hình ảnh nhân vật hoặc vật phẩm vừa mở khóa.  
- Một câu tagline cá nhân hóa. (vd: “Username, you’re on absolute fire\!”, “Countless small wins.”, “Great job, you showed up for yourself 100 days in a row\!” )  
- Logo LifeQuest và hashtag. (vd: 100dayswithLifeQuest)


2. **Weekly Streak Wrapped:** cung cấp weekly recap insights về hành trình sử dụng LifeQuest trong 1 tuần của người chơi.  
   Lấy cảm hứng từ Spotify Wrapped, LifeQuest có thể tạo weekly recap:  
- Số ngày hoạt động liên tục.  
- Tổng số quest đã hoàn thành.  
- Thời điểm người dùng hoạt động nhiều nhất.  
- Tổng XP đạt được.  
- Số milestone đã mở khóa.  
- Vật phẩm hiếm đã thu thập.

Ví dụ: "Your Week in Streaks: 7/7 days. 12 quests completed. 850 XP earned."

	**Why?** Người dùng có một sản phẩm nội dung cá nhân hóa để tự hào chia sẻ User-Generated Content, giúp LifeQuest có thêm organic reach mà không phải tự tạo toàn bộ nội dung quảng cáo.

3. **Other Content Campaigns đáng cân nhắc:**   
- **Quest Together:** Mời bạn bè cùng kéo dài streak, encourage thi xem ai có streak lâu/ các vật phẩm có được từ streak hiếm hơn. Người dùng chia sẻ, cùng nhau hoàn thành thử thách. Tạo motivation ganh đua, đồng hành. KPI: referral rate, invited users, group streak completion.  
- **Seasonal Streak Events:** Tổ chức các mùa streak theo chủ đề: Summer Streak, New Year New Me, Exam Survival Streak. Hợp tác với micro-influencers và student creators để chia sẻ hành trình duy trì streak trong mỗi thời điểm này. KPI: reach, cost per activated user, streak completion, returning users.

2. **Kênh và lý do:** 

| Kênh | Hoạt động | Vì sao chọn? |
| ----- | ----- | ----- |
| **TikTok** | Video ngắn về hành trình xây dựng streak, tình huống hài hước khi sắp mất streak, thử thách \#GiuNhip7Ngay. | Tiếp cận người trẻ 18–24, dễ lan truyền và phù hợp với nội dung ngắn, trực quan. |
| **Facebook Groups** | Đăng bài giới thiệu thử thách streak 7/14/30 ngày, chia sẻ tiến độ, khuyến khích người dùng rủ bạn bè tham gia. | Tận dụng các cộng đồng có sẵn, tạo sự tương tác và accountability giữa các thành viên. |

**Một câu cực ngắn để đưa vào slide:**

* **TikTok:** Short-form videos and streak challenges to drive awareness and app discovery.  
* **Facebook Groups:** Community-based challenges and progress sharing to encourage participation and referrals.

Lý do chọn hai kênh này còn có cơ sở từ brief: hiện tại LifeQuest đã có **30% acquisition từ TikTok (organic)** và **55% từ referrals/Facebook Groups**. Như vậy, mình đang ưu tiên phát triển những kênh đã có dấu hiệu thu hút người dùng, thay vì thử quá nhiều kênh mới.

3. **CAC ước tính:** (chi phí thu hút 1 người dùng)

## 3\. CAC ước tính – hiểu thế nào cho đúng?

Đây là phần quan trọng: **CAC (Customer Acquisition Cost)** là chi phí trung bình để có được *một khách hàng mới*, không phải chi phí để có một lượt tải app.

Có hai chỉ số dễ nhầm:

* **CPI (Cost Per Install):** Chi phí để có một lượt cài đặt.  
* **CAC:** Chi phí để có một khách hàng mới, thường được tính ở đây là một người dùng trả phí.

Công thức:

$CAC=\frac{Tổngchiphíthuhútkháchhàng}{Sốkháchhàngmới}$

### Những con số có trong brief

| Chỉ số | Ước tính |
| ----- | ----- |
| CPI (chi phí mỗi lượt cài đặt) | 8,000–15,000 VND |
| CAC (mỗi paying user) | 120,000–200,000 VND |

**Tại sao CAC cao hơn CPI?**

Vì không phải ai tải app cũng trở thành người trả phí. Ví dụ minh họa:

* Chi 10,000 VND để có một lượt cài đặt.  
* Nếu 10% người cài đặt trở thành paying users, cần khoảng 10 lượt cài đặt để có 1 paying user.  
* CAC khi đó \= 10,000 × 10 \= **100,000 VND/paying user**.

Đây chỉ là ví dụ để hiểu cách tính, không phải conversion rate thực tế của LifeQuest.

### Vậy nên ghi gì vào slide?

**CUSTOMER ACQUISITION COST (CAC)**

# 8–15k

VND / install (CPI)

# 120–200k

VND / paying user (CAC)

* Prioritise organic TikTok content and Facebook community engagement to minimise acquisition costs.  
* Track installs, registrations and paying-user conversion to optimise CAC.

4. **Kế hoạch hoạt động truyền thông 30 ngày \+ chỉ số:** 

**Thời điểm ra mắt: Đầu \- Giữa mùa hè (tháng 6 \- 7\)**

**Giai đoạn 1: Teaser về tính năng giữ chuỗi (Ngày 1 – 7\)**

* **Trên ứng dụng & kênh cộng đồng hiện có:**  
  * Đưa banner/pop-up thông báo sắp cập nhật.  
  * Tung video Teaser về tính năng trên các nền tảng truyền thông: Tiktok, Instagram, …  
* **Chỉ số KPI:**   
  * Lượt xem (Views) & tỷ lệ tương tác của video Teaser trên các nền tảng (TikTok, Instagram,…): **10000 views/nền tảng**  
  * Tỷ lệ nhấp (CTR) vào banner/popup thông báo tính năng mới ngay trong ứng dụng: **60%**

**Giai đoạn 2: Kích hoạt chuỗi đầu hè (Ngày 8 – 14\)**

* **Ra mắt chính thức Streak System:**  
  * Hiển thị rõ bộ đếm ngày chuỗi ngay trên màn hình chính hoặc hồ sơ nhân vật, kèm hiệu ứng hình ảnh biến đổi khi chuỗi tăng dần (ngọn lửa)  
  * Tạo nút **Mời bạn bè trong app cùng giữ chuỗi** để tận dụng mạng lưới người dùng sẵn có: Reward vật phẩm cho mỗi lượt mời qua code/link giới thiệu  
* **Chỉ số KPI:**   
  * Số lượng người dùng mới (đến từ code/link giới thiệu của người dùng cũ): **100**  
  * Tỷ lệ người dùng hoàn thành nhiệm vụ ngày đầu tiên để kích hoạt chuỗi: **70%**

**Giai đoạn 3: Nuôi chuỗi (Ngày 15 – 22\)**

* **Tung "Quest Chữa Cháy" (1–3 phút):**  
  * Nhắc user rằng vào những ngày bận hoặc lười, chỉ cần làm một quest siêu ngắn cũng đủ giữ chuỗi thay vì để mất trắng công sức.  
* **Kích hoạt cơ chế cứu chuỗi:**  
  * Cho phép dùng vật phẩm hoặc hoàn thành nhiệm vụ phụ để bảo vệ/hồi sinh chuỗi khi lỡ nhịp 1 ngày, kèm thông báo nhắc nhở nhẹ nhàng  
* **Chỉ số KPI:**   
  * Tỷ lệ người dùng sử dụng "Quest Chữa Cháy" (so với tổng lượt hoàn thành nhiệm vụ giữ chuỗi trong tuần): **60%**  
  * Tỷ lệ cứu chuỗi thành công: Số người dùng vật phẩm hoặc làm nhiệm vụ phụ để giữ/hồi sinh chuỗi trên tổng số người bị lỡ nhịp 1 ngày: **85%**

**Giai đoạn 4: Tổng kết (Ngày 23 – 30\)**

* **Thẻ thành tích "30 Ngày Giữ Chuỗi Mùa Hè":**  
  * Tạo ảnh tổng kết tự động hoặc template dễ chia sẻ gồm: *Chuỗi dài nhất đạt được, số ngày không bỏ lỡ, quest hoàn thành nhiều nhất, trạng thái nhân vật cuối tháng*.  
  * Cho lựa chọn chia sẻ lên mạng xã hội để nhận huy hiệu phần thưởng trong app.  
* **Thu thập dữ liệu & chuẩn bị chặng tiếp theo:**  
  * Hỏi user xem mốc thưởng nào tạo động lực nhất, ngày thứ mấy thường dễ rớt chuỗi nhất, và quest nào hợp mùa hè nhất để tinh chỉnh thuật toán giữ chuỗi cho tháng sau.  
* **Chỉ số KPI:**   
  * Tỷ lệ người dùng hoàn thành trọn vẹn chuỗi 30 ngày (hoặc đạt mốc chuỗi cao nhất): **70%**  
  * Tỷ lệ chia sẻ Thẻ thành tích lên mạng xã hội (UGC Share Rate): **60%**  
  * Tỷ lệ phản hồi khảo sát thu thập dữ liệu của người dùng trong app: **80%**

**Hoạt động triển khai:**

- **Booth trải nghiệm trực tiếp tại Orientation Day và Career Fairs:**   
  - Tổ chức không gian tương tác cho sinh viên dùng thử ứng dụng, khám phá tính năng   
  - Nhận ưu đãi độc quyền dành riêng cho học đường (Tạo tài khoản điền code ở booth thì được tặng kèm lá chắn chuỗi, voucher ưu đãi 10% hoặc trải nghiệm gói cao cấp miễn phí trong 30 ngày).  
- **Chỉ số KPI:**   
  - **Số lượt tạo tài khoản mới tại booth sử dụng mã quà tặng:** **50 user mới**  
  - **Tỷ lệ kích hoạt chuỗi đầu tiên (D1 – D3):** Tỷ lệ sinh viên tham gia từ booth thực sự hoàn thành ít nhất 1 quest để bắt đầu chuỗi trong 1–3 ngày sau sự kiện (đo chất lượng tệp người dùng thu về, tránh tình trạng tải app chỉ để nhận quà rồi xóa): **70% tổng số user lập sử dụng mã quà tặng**

  
