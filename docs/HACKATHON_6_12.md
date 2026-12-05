# Hackathon 6/12

> Source: https://docs.google.com/document/d/1-yr3dAXbGm3ik4_h083nQUdas0BproPHeTmf8_FeG40

## Tab 1

Deadline 12:00 \- 5/12  
[Hackathon612](https://drive.google.com/drive/folders/1af8EBZHX_f9QyiWBV_A0--9QZ7BlVr7U?usp=sharing)  
What do

* Setup repo/supabase/expo (kéo suộc về chạy đc mọi thứ như app gốc để mng hoạt động)   
* Chốt người trình bày  
* Slide 1 nguoi lam hay nhieu ng lam  
  * Mng doc qua xem ai phu trach phan nao nếu nhiều ng làm

* 

* Demo: a hieu

[https\://github.com/ReezChaoCau/LifeQuest-Streak](https://github.com/ReezChaoCau/LifeQuest-Streak)

MVPs:

1. Account có streak hiển thị đúng sau khi hoàn thành hoạt động trong ngày  
   1.   
2. Khi chưa xong việc trong ngày, UI cảnh báo nguy cơ mất chuỗi  
3. Đạt một mốc streak (thật hoặc seed hợp lệ) \-\> thấy thưởng/phản hồi  
4. Reload / login lại vẫn giữ streak

Bonus:

1. Lá chắn streak giới hạn theo tháng, mua bằng gold hoặc gói Plus mô phỏng  
2. Thẻ ảnh chia sẻ mốc streak  
3. Thống kê nhịp hoạt động theo tuần

Low priority:

* Máy thuyết trình của đội chuẩn bị đủ (HDMI)  
  * Slides (Chặng 3\)  
  * Demo trực tiếp (ko record sẵn)  
  * 1 may backup

Resources:  
[https\://life-quest-phi-inky.vercel.app/](https://life-quest-phi-inky.vercel.app/)  
[https\://www\.ycombinator.com/library/2u-how-to-build-your-seed-round-pitch-deck](https://www.ycombinator.com/library/2u-how-to-build-your-seed-round-pitch-deck)  
[https\://sequoiacap.com/article/writing-a-business-plan](https://sequoiacap.com/article/writing-a-business-plan)  
[https\://www\.guykawasaki.com/the-only-10-slides-you-need-in-your-pitch/](https://www.guykawasaki.com/the-only-10-slides-you-need-in-your-pitch/)  
[https\://www\.dropbox.com/resources/docsend-pitch-deck-research](https://www.dropbox.com/resources/docsend-pitch-deck-research)  
[https\://blog.jetbrains.com/ai/2026/06/how-to-win-a-hackathon-notes-from-the-judging-table/](https://blog.jetbrains.com/ai/2026/06/how-to-win-a-hackathon-notes-from-the-judging-table/) 

[https\://docs.google.com/document/d/12qlXn-5L3Cew2a0\_RQfGt6YeIxYgecxa/edit](https://docs.google.com/document/d/12qlXn-5L3Cew2a0_RQfGt6YeIxYgecxa/edit)

[https\://docs.google.com/presentation/d/1oEGcfNl2Zf-fk9bBIjBxRL5rkc67pCBt/edit?slide=id.h618d9941ee24d0c6\_0\_405\#slide=id.h618d9941ee24d0c6\_0\_405](https://docs.google.com/presentation/d/1oEGcfNl2Zf-fk9bBIjBxRL5rkc67pCBt/edit?slide=id.h618d9941ee24d0c6_0_405#slide=id.h618d9941ee24d0c6_0_405)

**Draft:**  
\-Hệ thống exp: tăng exp sẽ được tăng một stat chỉ định/ngẫu nhiên vĩnh viễn lên một khoảng nhất định (x2 streak, reduce criteria,point boost, luckyroll,..)  
\-Có thể cứu lại streak bằng cách làm một vài các quest nhỏ để hồi lại streak hoặc xem quảng cáo  
\-Hệ thống vật phẩm ảo (xếp hạng theo rarity \- uncommon, common, rare, legendary,..)  
    \+ Tạo ra một hệ thống vật phẩm ảo có thể nhận được khi quay vật phẩm và đổi lượt quay từ điểm thưởng   
    \+ Khi người dung đạt đến các mốc streak như 7-14-30-45-60 thì sẽ được tặng một vật phẩm ngẫu nhiên ở độ hiếm nhất định cùng một số lượng quay vật phẩm  
    \+Người dùng sẽ có trang bị số lượng nhất định	

    \+Các vật phẩm sẽ có stat ngẫu nhiên ví dụ như 

* X2 streak: vật phẩm sẽ giúp tăng tỉ lệ \+2 streak của ngày hoàn thành nhiệm vụ(Vật phẩm không quá 15%)  
* Coin boost: giúp tăng số coin nhận được trong ngày(không quá 10%)  
* Lucky roll: giúp tăng tỉ lệ ra vật phẩm hiếm (không quá 15%) (Ví dụ tỉ lệ đồ là 45-33-15-6-1 thì sẽ lấy 15% của 2 mốc đầu để cộng cho các mốc sau \=\>35-28-22-11-4)  
- Xử lí vật phẩm lặp lại: các vật phẩm thu được đều lưu lại trong inventory \-\> sau đó người dùng được cho tính năng đập đồ để tăng chỉ số/rarity hoặc mất toàn bộ  
- Ở các mốc tuần/tháng/năm hoặc streak đặc biệt (50, 100, 200,..) người dùng được cho option để chia sẻ progress, achievements,.. Lên các nền tảng mxh nhằm quảng bá sản phẩm và khoe chiến tích (giống spotify, youtube music year recap) 

**Polished: (Bản final các devs duyệt từ nháp rồi chia công việc)** 

- Nhận điểm thưởng dựa trên việc hoàn thành quest. \[1,3\] \[x\]  
- Điểm thưởng có thể dùng để Gacha vật phẩm \[1\]\[x\]  
- Hệ thống vật phẩm ảo xếp hạng theo rarity (uncommon, common, rare, epic, legendary,..) \[1\]\[x\]  
- Hệ thống chỉ số (stat): vật phẩm tăng vĩnh viễn một chỉ số cố định hoặc ngẫu nhiên trong giới hạn cho phép (x2 streak, giảm tiêu chí, tăng điểm thưởng, lucky roll,...). \[1\]\[x\]  
- Quà theo mốc streak (MVP 3): khi đạt các mốc 7 \- 14 \- 30 \- 45 \- 60 ngày, người dùng nhận một vật phẩm ngẫu nhiên ở độ hiếm nhất định cùng một số lượt quay.\[3\]\[x\]  
- Cứu streak: người dùng có thể khôi phục streak bị mất bằng cách hoàn thành vài quest nhỏ hoặc xem quảng cáo. \[3\]\[x\]  
- Trang bị: mỗi người dùng chỉ được trang bị một số lượng vật phẩm nhất định. \[1,2,3\]\[x\]  
- Stat ngẫu nhiên của vật phẩm: X2 Streak (tăng tỉ lệ \+2 streak khi hoàn thành nhiệm vụ trong ngày, tối đa 15%); Coin Boost (tăng số coin nhận được trong ngày, tối đa 10%); Lucky Roll (tăng tỉ lệ ra vật phẩm hiếm, tối đa 15%; ví dụ tỉ lệ 45-33-15-6-1 sẽ lấy 15% của hai mốc đầu cộng cho các mốc sau thành 35-28-22-11-4). \[1,3\]\[x\]  
- Xử lí vật phẩm trùng lặp: mọi vật phẩm thu được đều lưu trong inventory, người dùng có thể đập đồ để tăng chỉ số/rarity (hoặc mất toàn bộ nếu thất bại).\[1\]\[x\]  
- Chia sẻ thành tích (Bonus 2): ở các mốc tuần/tháng/năm hoặc streak đặc biệt (50, 100, 200,...), người dùng có thể chia sẻ progress và achievements lên mạng xã hội để quảng bá sản phẩm và khoe chiến tích (giống Spotify, YouTube Music year recap).\[3\]\[x\]

**Chia việc:**  
[https\://github.com/ReezChaoCau/LifeQuest-Streak](https://github.com/ReezChaoCau/LifeQuest-Streak)

1. Items and Gacha engine (anh Hiếu)  
   1. Item list with 5 rarities  
   2. Gacha odds and roll  
   3. Coin boost  
   4. Inventory and Upgrades (with fail chances increasing)  
   5. Lucky roll (optional)  
2. Deploy, Demo accounts, test.(Đăng Minh)  
   1. Quản lí việc app online 3 bản web/Ios/Android (hoạt động theo đúng mong muốn trong ngày ra mắt)  
   2. Đảm bảo 4 MVPs lên sàn  
   3. Làm demo để trình bày (+quay clip \<90s theo yêu cầu)  
3. Streak core  (HNGUYEN)  
   1. Streak count, streak recovery  
   2. warning/reminder on activating streak  
   3. Milestone gifts (7-14-30-..)  
   4. Recap share  
4. Screen (Hoàng Anh)  
   1. Đảm bảo các tính năng hiện thị tốt lên màn hình (Frontend)  
      1. Inventory (shows equiped items \+ unequiped)  
      2. Gacha screen \[close/openinventory/reroll\]  
      3. Rarity colors  
      4. Gift receive/reveals  
      5. Streak status

**Todolist  (kovande suggest)**

- [x] ~~GearDraw (gacha) add to sidebar~~  
- [x] ~~Upgrade rework:~~  
  - [x] ~~Menu mới dành riêng cho “Upgrade” same same inventory~~  
  - [x] ~~Chọn 1 món đồ làm gốc \-\> Inventory chỉ hiển còn hiện item duplicated của gốc. Đập được nhiều items với nhau (tăng tỉ lệ thành công; có cap max để ko unfair). Tỉ lệ thành công vẫn thay đổi dựa trên rarity~~  
- [x] ~~Streak status/count stick to sidebar (top of sidebar)~~  
- [x] ~~Add items with 2 or more effects~~  
- [x] ~~Fix streak reward (7,14,30,..): Day7-Common, not uncommon,..~~  
- [x] ~~Split roll button to \[roll\]\[rollx5\]\[rollx10\]~~  
- [x] ~~If realtime notification is not available, can replace it by changing the streak flame smaller over time in a day~~  
- [x] ~~Increase the success rate of upgrading items when reaching a certain number of failed upgrading~~

On rolls single, should add option to reroll  
On rolls multiple, items list should be sorted from left to right with rarity decrease  
\====\> done  
In Upgrade, “success chance” should be sticky and on the right (web), and stick \+ always display on android/ios  
\====\> done

**Problem**:  
Switch tabs between Gear Draw, Inventory, Upgrade is uneven  
Uneven width inside Upgrade tab  
Only shows 1 item when rolls multiple  
"Not equipped" inside Inventory tab doesnt really make sense  
\=\>\>\>\>\>\>\>\>\>\>\>\>\>. xong 

**Question:**  
Logic đằng sau số lượng cộng stats của item là gì? tại sao chỉ có Legendary và Epic mới có 2 hiệu ứng?  
\-\> Muốn sửa thành các item rarity nào cũng có chance ra \>=1 số stats cộng nhưng tùy theo rarity (vd: common 5% cộng 2stats; legendary 80% cộng 2 stats) \==========\> xong

Commit a9b7add đã lên main:  
\- Ba tab Gear Draw, Inventory, Upgrade và các thẻ chọn đồ trong Upgrade đã được chỉnh đều chiều rộng.  
\- Quay ×5/×10 hiển thị đủ từng món trong màn mở quà.  
\- “Not equipped” đã đổi thành “Gear bag” / “Kho đồ”.  
\- Mỗi vật phẩm quay có 1 hiệu ứng chính. Xác suất có hiệu ứng thứ hai là Common 5%, Uncommon 15%, Rare 35%, Epic 60%, Legendary 80%. Mức cộng chỉ số được chọn ngẫu nhiên theo độ hiếm và chịu giới hạn khi trang bị.

[https\://lifequest.hieuds.com/](https://lifequest.hieuds.com/)

| Phần việc | Kết quả đối chiếu |
| ----- | ----- |
| Hiếu — Items & Gacha | Đã có vàng từ quest, quay 50 vàng/lượt, 5 độ hiếm, kho giữ từng bản sao và 3 ô trang bị. Nâng cấp dùng đồ trùng, nếu thất bại thì mất cả hai món dùng để nâng. Tỷ lệ thất bại tăng 20% → 40% → 60% → 80%. Giới hạn cộng dồn khi trang bị là Coin Boost 10%, Lucky Roll 15%, X2 Streak 15%. Lucky Roll đạt đúng bảng 35–28–22–11–4 khi tối đa. [Luật gacha](https://github.com/ReezChaoCau/LifeQuest-Streak/blob/main/src/domain/rules.ts) · [Xử lý giao dịch](https://github.com/ReezChaoCau/LifeQuest-Streak/blob/main/supabase/migrations/20261203090000_items_and_gacha.sql) |
| HNGUYEN — Streak | Đã có đếm streak khi hoàn thành quest daily hệ thống, cảnh báo trong app, nhắc giờ trên Android/iOS và quà tại 7, 14, 30, 45, 60, 90\. Cứu streak có thử thách thể lực, Recovery Shield và quảng cáo mô phỏng. Lượt quay thưởng theo mốc được quay tự động lúc nhận quà. [Mốc quà](https://github.com/ReezChaoCau/LifeQuest-Streak/blob/main/src/domain/catalog/streakGifts.ts) · [Màn cứu streak](https://github.com/ReezChaoCau/LifeQuest-Streak/blob/main/src/features/streak/StreakRecoveryPanel.tsx) |
| Hoàng Anh — Frontend | Đã có kho đồ tách đồ đang trang bị và đồ trong túi, màn gacha, màu theo độ hiếm, hiệu ứng mở quà và màn trạng thái streak. [Ảnh giao diện](https://github.com/ReezChaoCau/LifeQuest-Streak#screenshots) |
|  |  |

**Checklist LifeQuest**

Đã làm và đưa vào main  
\- \[x\] Làm hệ thống vật phẩm và gacha 5 độ hiếm, gồm tỷ lệ quay, Coin Boost, Lucky Roll, kho đồ, trang bị và nâng cấp bằng đồ trùng.  
\- \[x\] Tích hợp streak với nhiệm vụ Daily hệ thống, quà theo mốc, khôi phục streak và hiệu ứng mở quà.  
\- \[x\] Thêm 3 giao diện Original, Light và Arcade. Đăng nhập và đăng ký luôn dùng Original · Dark & gold. Người chơi đổi giao diện trong Cài đặt sau khi đăng nhập.  
\- \[x\] Thêm nhắc streak trên web, có bật/tắt, chọn giờ và thông báo ở tab nền khi trình duyệt cho phép. Tab LifeQuest cần còn mở.  
\- \[x\] Sửa form đăng nhập và đăng ký để phân biệt sai thông tin, chưa xác nhận email và quá nhiều lần thử. Đăng ký chờ xác nhận không còn bị báo nhầm là tài khoản đã tồn tại.  
\- \[x\] Cập nhật README, ảnh giao diện và hướng dẫn. Đã xác nhận cả 7 nhánh đều có trong main và không còn PR đang mở. GitHub main  
Đã kiểm tra  
\- \[x\] TypeScript, build web, luật game và kiểm tra SQL cho gacha, streak.  
\- \[x\] Các màn chính trên trình duyệt ở độ rộng 320, 390 và 1440 px. Đã thử đổi giao diện, mở gacha, nhận quà và đăng xuất bằng dữ liệu mẫu.  
\- \[x\] Luồng báo lỗi đăng nhập, đăng ký chờ xác nhận và cài giờ nhắc bằng Supabase mô phỏng.

18:00-4/12  
**Hoàng Anh**  
\- \[x\] Nâng cấp animation Gacha theo độ hiếm. Phong ấn đổi màu theo từng bậc, Epic và Legendary có tia xoay, riêng Legendary có thêm vệt sáng quét. Chỉ số thưởng chạy từ 0 lên giá trị nhận được.  
\- \[x\] Chỉnh màu Uncommon xanh lá rõ hơn và Epic tím rõ hơn.  
\- \[x\] Căn đều các ô trong kho đồ và giữ bảng chi tiết bên cạnh khi cuộn trên desktop.  
\- \[x\] Tách nút Tháo trang bị khỏi nút xem chi tiết, và nút Làm Daily khỏi nút mở thẻ streak để tránh một lần bấm chạy hai thao tác.  
**Hiếu**  
\- \[x\] Kiểm tra các thay đổi mới của Hoàng Anh: mở liên tiếp đồ Legendary và Common, tháo trang bị, bấm nút Làm Daily và kiểm tra bảng chi tiết kho đồ khi cuộn.  
\- \[x\] Bổ sung ảnh kết quả quay Legendary và kho đồ desktop vào README. Thay ảnh Home và Cài đặt bị trùng.  
\- \[x\] Đưa bộ ảnh mới lên main qua PR \#9.  
\=\> [https\://lifequest.hieuds.com/](https://lifequest.hieuds.com/)

21h51-4/12

**ReezChaoCau** — Recap và chia sẻ streak  
\- \[x\] Làm recap dạng story tự mở khi đạt streak 30, 60, 100, 200, 300… Hoàn thành Daily được \+2 streak và nhảy qua mốc vẫn kích hoạt recap.  
\- \[x\] Recap hiển thị số ngày streak, cấp nhân vật, số thành tích đã mở, số quest đã hoàn thành và quà nếu mốc đó có thưởng.  
\- \[x\] Tạo thẻ tổng kết PNG ở cuối recap.  
\- \[x\] Thêm nút xem lại recap của streak hiện tại trong màn Streak. Commit 5cde7e7  
**Anh Hiếu** — Gacha, Upgrade và streak  
\- \[x\] Sửa màu số ngày đang chọn trong lịch Progress ở hai theme Light và Arcade. PR \#10  
\- \[x\] Thêm Gear Draw và Upgrade vào sidebar. Ghim số ngày và trạng thái streak ở đầu sidebar.  
\- \[x\] Làm màn Upgrade riêng. Chọn món gốc để lọc bản sao cùng loại chưa trang bị. Dùng tối đa 4 nguyên liệu. Mỗi bản sao thêm sau bản đầu cộng 5 điểm phần trăm, trần 95% và tỷ lệ gốc vẫn theo độ hiếm.  
\- \[x\] Thêm quay ×1 / ×5 / ×10 giá 50 / 250 / 500 vàng. Mở hiệu ứng cho món hiếm nhất và hiện đủ kết quả trong danh sách.  
\- \[x\] Thêm hai hiệu ứng khác nhau cho đồ Epic và Legendary mới.  
\- \[x\] Chỉnh quà streak ở mốc 7 / 14 / 30 / 45 / 60 / 90 thành Common / Uncommon / Rare / Rare / Epic / Legendary, kèm lượt quay thưởng.  
\- \[x\] Cho lửa streak nhỏ dần khi gần nửa đêm nếu chưa hoàn thành Daily hệ thống.  
\- \[x\] Kiểm tra SQL cho quay nhiều lượt và nâng cấp đồ trùng. Thử lại cùng giao dịch không bị trừ vàng lần hai. Kiểm tra luồng Gacha và Upgrade trên web ở 390 và 1440 px bằng dữ liệu mẫu.

\======================================

Khai báo tool sử dụng trong quá trình làm bài:  
\[tools: loại; Dùng cho phần việc nào; Giấy phép/link\]

Claude/Codex: Hỗ trợ viết/chỉnh sửa code, commit, push, tạo/chỉnh sửa hình ảnh/icon  
Supabase:  
Expo-notifications: thư viện mã nguồn mở; thông báo nhắc giữ streak; MIT  
Monsterrat, Space Grotesk, VT323: Font; Kiểu chữ theme light và Arcade; OFL-1.1  
MaterialCommunityIcons: Bộ Icon; Biểu tượng vật phẩm, Gacha, Streak; Apache-2.0  


## Tab 2

**Draft:**  
\-Hệ thống exp: tăng exp sẽ được tăng một stat chỉ định/ngẫu nhiên vĩnh viễn lên một khoảng nhất định (x2 streak, reduce criteria,point boost, luckyroll,..)  
\-Có thể cứu lại streak bằng cách làm một vài các quest nhỏ để hồi lại streak hoặc xem quảng cáo  
\-Hệ thống vật phẩm ảo (xếp hạng theo rarity \- uncommon, common, rare, legendary,..)  
    \+ Tạo ra một hệ thống vật phẩm ảo có thể nhận được khi quay vật phẩm và đổi lượt quay từ điểm thưởng   
    \+ Khi người dung đạt đến các mốc streak như 7-14-30-45-60 thì sẽ được tặng một vật phẩm ngẫu nhiên ở độ hiếm nhất định cùng một số lượng quay vật phẩm  
    \+Người dùng sẽ có trang bị số lượng nhất định	

    \+Các vật phẩm sẽ có stat ngẫu nhiên ví dụ như 

* X2 streak: vật phẩm sẽ giúp tăng tỉ lệ \+2 streak của ngày hoàn thành nhiệm vụ(Vật phẩm không quá 15%)  
* Coin boost: giúp tăng số coin nhận được trong ngày(không quá 10%)  
* Lucky roll: giúp tăng tỉ lệ ra vật phẩm hiếm (không quá 15%) (Ví dụ tỉ lệ đồ là 45-33-15-6-1 thì sẽ lấy 15% của 2 mốc đầu để cộng cho các mốc sau \=\>35-28-22-11-4)  
- Xử lí vật phẩm lặp lại: các vật phẩm thu được đều lưu lại trong inventory \-\> sau đó người dùng được cho tính năng đập đồ để tăng chỉ số/rarity hoặc mất toàn bộ  
- Ở các mốc tuần/tháng/năm hoặc streak đặc biệt (50, 100, 200,..) người dùng được cho option để chia sẻ progress, achievements,.. Lên các nền tảng mxh nhằm quảng bá sản phẩm và khoe chiến tích (giống spotify, youtube music year recap) 

**Polished: (Bản final các devs duyệt từ nháp rồi chia công việc)** 

- Nhận điểm thưởng dựa trên việc hoàn thành quest. \[1,3\] \[x\]  
- Điểm thưởng có thể dùng để Gacha vật phẩm \[1\]\[x\]  
- Hệ thống vật phẩm ảo xếp hạng theo rarity (uncommon, common, rare, epic, legendary,..) \[1\]\[x\]  
- Hệ thống chỉ số (stat): vật phẩm tăng vĩnh viễn một chỉ số cố định hoặc ngẫu nhiên trong giới hạn cho phép (x2 streak, giảm tiêu chí, tăng điểm thưởng, lucky roll,...). \[1\]\[x\]  
- Quà theo mốc streak (MVP 3): khi đạt các mốc 7 \- 14 \- 30 \- 45 \- 60 ngày, người dùng nhận một vật phẩm ngẫu nhiên ở độ hiếm nhất định cùng một số lượt quay.\[3\]\[x\]  
- Cứu streak: người dùng có thể khôi phục streak bị mất bằng cách hoàn thành vài quest nhỏ hoặc xem quảng cáo. \[3\]\[x\]  
- Trang bị: mỗi người dùng chỉ được trang bị một số lượng vật phẩm nhất định. \[1,2,3\]\[x\]  
- Stat ngẫu nhiên của vật phẩm: X2 Streak (tăng tỉ lệ \+2 streak khi hoàn thành nhiệm vụ trong ngày, tối đa 15%); Coin Boost (tăng số coin nhận được trong ngày, tối đa 10%); Lucky Roll (tăng tỉ lệ ra vật phẩm hiếm, tối đa 15%; ví dụ tỉ lệ 45-33-15-6-1 sẽ lấy 15% của hai mốc đầu cộng cho các mốc sau thành 35-28-22-11-4). \[1,3\]\[x\]  
- Xử lí vật phẩm trùng lặp: mọi vật phẩm thu được đều lưu trong inventory, người dùng có thể đập đồ để tăng chỉ số/rarity (hoặc mất toàn bộ nếu thất bại).\[1\]\[x\]  
- Chia sẻ thành tích (Bonus 2): ở các mốc tuần/tháng/năm hoặc streak đặc biệt (50, 100, 200,...), người dùng có thể chia sẻ progress và achievements lên mạng xã hội để quảng bá sản phẩm và khoe chiến tích (giống Spotify, YouTube Music year recap).\[3\]\[x\]

**Chia việc:**  
[https\://github.com/ReezChaoCau/LifeQuest-Streak](https://github.com/ReezChaoCau/LifeQuest-Streak)

1. Items and Gacha engine (anh Hiếu)  
   1. Item list with 5 rarities  
   2. Gacha odds and roll  
   3. Coin boost  
   4. Inventory and Upgrades (with fail chances increasing)  
   5. Lucky roll (optional)  
2. Deploy, Demo accounts, test.(Đăng Minh)  
   1. Quản lí việc app online 3 bản web/Ios/Android (hoạt động theo đúng mong muốn trong ngày ra mắt)  
   2. Đảm bảo 4 MVPs lên sàn  
   3. Làm demo để trình bày (+quay clip \<90s theo yêu cầu)  
3. Streak core  (HNGUYEN)  
   1. Streak count, streak recovery  
   2. warning/reminder on activating streak  
   3. Milestone gifts (7-14-30-..)  
   4. Recap share  
4. Screen (Hoàng Anh)  
   1. Đảm bảo các tính năng hiện thị tốt lên màn hình (Frontend)  
      1. Inventory (shows equiped items \+ unequiped)  
      2. Gacha screen \[close/openinventory/reroll\]  
      3. Rarity colors  
      4. Gift receive/reveals  
      5. Streak status

**Todolist  (kovande suggest)**

- [x] ~~GearDraw (gacha) add to sidebar~~  
- [x] ~~Upgrade rework:~~  
  - [x] ~~Menu mới dành riêng cho “Upgrade” same same inventory~~  
  - [x] ~~Chọn 1 món đồ làm gốc \-\> Inventory chỉ hiển còn hiện item duplicated của gốc. Đập được nhiều items với nhau (tăng tỉ lệ thành công; có cap max để ko unfair). Tỉ lệ thành công vẫn thay đổi dựa trên rarity~~  
- [x] ~~Streak status/count stick to sidebar (top of sidebar)~~  
- [x] ~~Add items with 2 or more effects~~  
- [x] ~~Fix streak reward (7,14,30,..): Day7-Common, not uncommon,..~~  
- [x] ~~Split roll button to \[roll\]\[rollx5\]\[rollx10\]~~  
- [x] ~~If realtime notification is not available, can replace it by changing the streak flame smaller over time in a day~~  
- [x] ~~Increase the success rate of upgrading items when reaching a certain number of failed upgrading~~

On rolls single, should add option to reroll  
On rolls multiple, items list should be sorted from left to right with rarity decrease  
\====\> done  
In Upgrade, “success chance” should be sticky and on the right (web), and stick \+ always display on android/ios  
\====\> done

**Problem**:  
Switch tabs between Gear Draw, Inventory, Upgrade is uneven  
Uneven width inside Upgrade tab  
Only shows 1 item when rolls multiple  
"Not equipped" inside Inventory tab doesnt really make sense  
\=\>\>\>\>\>\>\>\>\>\>\>\>\>. xong 

**Question:**  
Logic đằng sau số lượng cộng stats của item là gì? tại sao chỉ có Legendary và Epic mới có 2 hiệu ứng?  
\-\> Muốn sửa thành các item rarity nào cũng có chance ra \>=1 số stats cộng nhưng tùy theo rarity (vd: common 5% cộng 2stats; legendary 80% cộng 2 stats) \==========\> xong

Commit a9b7add đã lên main:  
\- Ba tab Gear Draw, Inventory, Upgrade và các thẻ chọn đồ trong Upgrade đã được chỉnh đều chiều rộng.  
\- Quay ×5/×10 hiển thị đủ từng món trong màn mở quà.  
\- “Not equipped” đã đổi thành “Gear bag” / “Kho đồ”.  
\- Mỗi vật phẩm quay có 1 hiệu ứng chính. Xác suất có hiệu ứng thứ hai là Common 5%, Uncommon 15%, Rare 35%, Epic 60%, Legendary 80%. Mức cộng chỉ số được chọn ngẫu nhiên theo độ hiếm và chịu giới hạn khi trang bị.

[https\://lifequest.hieuds.com/](https://lifequest.hieuds.com/)

| Phần việc | Kết quả đối chiếu |
| ----- | ----- |
| Hiếu — Items & Gacha | Đã có vàng từ quest, quay 50 vàng/lượt, 5 độ hiếm, kho giữ từng bản sao và 3 ô trang bị. Nâng cấp dùng đồ trùng, nếu thất bại thì mất cả hai món dùng để nâng. Tỷ lệ thất bại tăng 20% → 40% → 60% → 80%. Giới hạn cộng dồn khi trang bị là Coin Boost 10%, Lucky Roll 15%, X2 Streak 15%. Lucky Roll đạt đúng bảng 35–28–22–11–4 khi tối đa. [Luật gacha](https://github.com/ReezChaoCau/LifeQuest-Streak/blob/main/src/domain/rules.ts) · [Xử lý giao dịch](https://github.com/ReezChaoCau/LifeQuest-Streak/blob/main/supabase/migrations/20261203090000_items_and_gacha.sql) |
| HNGUYEN — Streak | Đã có đếm streak khi hoàn thành quest daily hệ thống, cảnh báo trong app, nhắc giờ trên Android/iOS và quà tại 7, 14, 30, 45, 60, 90\. Cứu streak có thử thách thể lực, Recovery Shield và quảng cáo mô phỏng. Lượt quay thưởng theo mốc được quay tự động lúc nhận quà. [Mốc quà](https://github.com/ReezChaoCau/LifeQuest-Streak/blob/main/src/domain/catalog/streakGifts.ts) · [Màn cứu streak](https://github.com/ReezChaoCau/LifeQuest-Streak/blob/main/src/features/streak/StreakRecoveryPanel.tsx) |
| Hoàng Anh — Frontend | Đã có kho đồ tách đồ đang trang bị và đồ trong túi, màn gacha, màu theo độ hiếm, hiệu ứng mở quà và màn trạng thái streak. [Ảnh giao diện](https://github.com/ReezChaoCau/LifeQuest-Streak#screenshots) |
|  |  |

**Checklist LifeQuest**

Đã làm và đưa vào main  
\- \[x\] Làm hệ thống vật phẩm và gacha 5 độ hiếm, gồm tỷ lệ quay, Coin Boost, Lucky Roll, kho đồ, trang bị và nâng cấp bằng đồ trùng.  
\- \[x\] Tích hợp streak với nhiệm vụ Daily hệ thống, quà theo mốc, khôi phục streak và hiệu ứng mở quà.  
\- \[x\] Thêm 3 giao diện Original, Light và Arcade. Đăng nhập và đăng ký luôn dùng Original · Dark & gold. Người chơi đổi giao diện trong Cài đặt sau khi đăng nhập.  
\- \[x\] Thêm nhắc streak trên web, có bật/tắt, chọn giờ và thông báo ở tab nền khi trình duyệt cho phép. Tab LifeQuest cần còn mở.  
\- \[x\] Sửa form đăng nhập và đăng ký để phân biệt sai thông tin, chưa xác nhận email và quá nhiều lần thử. Đăng ký chờ xác nhận không còn bị báo nhầm là tài khoản đã tồn tại.  
\- \[x\] Cập nhật README, ảnh giao diện và hướng dẫn. Đã xác nhận cả 7 nhánh đều có trong main và không còn PR đang mở. GitHub main  
Đã kiểm tra  
\- \[x\] TypeScript, build web, luật game và kiểm tra SQL cho gacha, streak.  
\- \[x\] Các màn chính trên trình duyệt ở độ rộng 320, 390 và 1440 px. Đã thử đổi giao diện, mở gacha, nhận quà và đăng xuất bằng dữ liệu mẫu.  
\- \[x\] Luồng báo lỗi đăng nhập, đăng ký chờ xác nhận và cài giờ nhắc bằng Supabase mô phỏng.

18:00-4/12  
**Hoàng Anh**  
\- \[x\] Nâng cấp animation Gacha theo độ hiếm. Phong ấn đổi màu theo từng bậc, Epic và Legendary có tia xoay, riêng Legendary có thêm vệt sáng quét. Chỉ số thưởng chạy từ 0 lên giá trị nhận được.  
\- \[x\] Chỉnh màu Uncommon xanh lá rõ hơn và Epic tím rõ hơn.  
\- \[x\] Căn đều các ô trong kho đồ và giữ bảng chi tiết bên cạnh khi cuộn trên desktop.  
\- \[x\] Tách nút Tháo trang bị khỏi nút xem chi tiết, và nút Làm Daily khỏi nút mở thẻ streak để tránh một lần bấm chạy hai thao tác.  
**Hiếu**  
\- \[x\] Kiểm tra các thay đổi mới của Hoàng Anh: mở liên tiếp đồ Legendary và Common, tháo trang bị, bấm nút Làm Daily và kiểm tra bảng chi tiết kho đồ khi cuộn.  
\- \[x\] Bổ sung ảnh kết quả quay Legendary và kho đồ desktop vào README. Thay ảnh Home và Cài đặt bị trùng.  
\- \[x\] Đưa bộ ảnh mới lên main qua PR \#9.  
\=\> [https\://lifequest.hieuds.com/](https://lifequest.hieuds.com/)

21h51-4/12

**ReezChaoCau** — Recap và chia sẻ streak  
\- \[x\] Làm recap dạng story tự mở khi đạt streak 30, 60, 100, 200, 300… Hoàn thành Daily được \+2 streak và nhảy qua mốc vẫn kích hoạt recap.  
\- \[x\] Recap hiển thị số ngày streak, cấp nhân vật, số thành tích đã mở, số quest đã hoàn thành và quà nếu mốc đó có thưởng.  
\- \[x\] Tạo thẻ tổng kết PNG ở cuối recap.  
\- \[x\] Thêm nút xem lại recap của streak hiện tại trong màn Streak. Commit 5cde7e7  
**Anh Hiếu** — Gacha, Upgrade và streak  
\- \[x\] Sửa màu số ngày đang chọn trong lịch Progress ở hai theme Light và Arcade. PR \#10  
\- \[x\] Thêm Gear Draw và Upgrade vào sidebar. Ghim số ngày và trạng thái streak ở đầu sidebar.  
\- \[x\] Làm màn Upgrade riêng. Chọn món gốc để lọc bản sao cùng loại chưa trang bị. Dùng tối đa 4 nguyên liệu. Mỗi bản sao thêm sau bản đầu cộng 5 điểm phần trăm, trần 95% và tỷ lệ gốc vẫn theo độ hiếm.  
\- \[x\] Thêm quay ×1 / ×5 / ×10 giá 50 / 250 / 500 vàng. Mở hiệu ứng cho món hiếm nhất và hiện đủ kết quả trong danh sách.  
\- \[x\] Thêm hai hiệu ứng khác nhau cho đồ Epic và Legendary mới.  
\- \[x\] Chỉnh quà streak ở mốc 7 / 14 / 30 / 45 / 60 / 90 thành Common / Uncommon / Rare / Rare / Epic / Legendary, kèm lượt quay thưởng.  
\- \[x\] Cho lửa streak nhỏ dần khi gần nửa đêm nếu chưa hoàn thành Daily hệ thống.  
\- \[x\] Kiểm tra SQL cho quay nhiều lượt và nâng cấp đồ trùng. Thử lại cùng giao dịch không bị trừ vàng lần hai. Kiểm tra luồng Gacha và Upgrade trên web ở 390 và 1440 px bằng dữ liệu mẫu.

\======================================



## Tab 3

Khai báo tool sử dụng trong quá trình làm bài:  
\[tools: loại; Dùng cho phần việc nào; Giấy phép/link\]

Claude/Codex: Hỗ trợ viết/chỉnh sửa code, commit, push, tạo/chỉnh sửa hình ảnh/icon  
Supabase:  
Expo-notifications: thư viện mã nguồn mở; thông báo nhắc giữ streak; MIT  
Monsterrat, Space Grotesk, VT323: Font; Kiểu chữ theme light và Arcade; OFL-1.1  
MaterialCommunityIcons: Bộ Icon; Biểu tượng vật phẩm, Gacha, Streak; Apache-2.0  

