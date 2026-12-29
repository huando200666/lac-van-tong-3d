'use strict';
// Family keys and variant numbers are save IDs. Never use a display name as a key.
const Treasury=(()=>{
 const grades=['Phàm khí','Pháp khí','Linh khí','Pháp bảo','Cổ bảo','Linh bảo','Thông thiên linh bảo','Tiên khí','Hỗn nguyên chí bảo'];
 const gates=[0,2,15,19,23,26,29,36,39];
 const gateNames=['Phàm Nhân','Luyện Khí','Trúc Cơ','Kết Đan','Nguyên Anh','Hóa Thần','Luyện Hư','Chân Tiên','Đại La'];
 const schools=['Công kích','Phòng ngự','Hỗ trợ','Khống chế'];
 const modes=[
  ['Trực phát','Phát động tức thì, tiêu hao thấp.',1,1,1],
  ['Song hưởng','Lưu dấu tại chỗ, phát lần thứ hai sau 1,2 giây.',1.24,1.2,.71],
  ['Nghịch lưu','Hiến 8% sinh lực thay một phần linh lực, tăng uy lực và kéo dài hiệu lực.',.52,1.3,1.5],
  ['Kết giới','Đặt trận ba nhịp trong 4 giây. Phải đứng trong 6 m để duy trì.',1.48,1.55,.61]
 ];
 // Each entry supplies an actual spell, mana cost, cooldown and reach in metres.
 const families=[
 ['jian','Phi kiếm','Bám theo địch gần nhất và xuyên giáp bằng một đòn chí mạng.',14,5,24,'Thanh Khê Kiếm|Song Nhạn Hồi Phong|Huyết Trúc Phi Tinh|Bắc Đẩu Tàng Phong'],
 ['fan','Kiếm trận','Cắm sáu đoản kiếm quanh mục tiêu, kéo địch về tâm.',22,9,17,'Lục Diệp Trận|Vân Trung Đối Nguyệt|Xích Hà Khốn Long|Thiên La Kiếm Đồ'],
 ['knife','Phi đao','Phóng quạt ba lưỡi đao, địch càng gần càng dễ trúng nhiều lưỡi.',13,5,12,'Liễu Nhẫn|Song Ngư Đao|Xích Nha Tán Nhận|Mặc Vũ Luân Đao'],
 ['spear','Linh thương','Đâm xuyên hàng địch, đẩy chúng ra phía trước.',15,6,16,'Thanh La Thương|Tử Điện Kích|Ngự Hải Xà Mâu|Kình Thiên Trụ'],
 ['bow','Linh cung','Đánh dấu và hạ chậm kẻ ở xa nhất trong tầm.',16,6,32,'Ngọc Vũ Cung|Câu Nguyệt Tiễn|Liệp Hồn Xuyên Vân|Cửu Tiêu Xạ Nhật'],
 ['stamp','Bảo ấn','Nện ấn xuống đất, làm choáng cả nhóm.',23,10,16,'Sơn Hà Ấn|Phục Lôi Song Ấn|Bàn Sơn Hồng Ngọc|Vạn Nhạc Trấn Tâm'],
 ['fire','Hỏa luân','Thiêu đốt kẻ địch trong vòng lửa.',18,8,14,'Hỏa Tước Luân|Song Viêm Lưu Ảnh|Phượng Huyết Hỏa Xa|Diệm Liên Thần Bàn'],
 ['ball','Lôi châu','Sét nối tối đa bốn địch gần nhau, mỗi tia làm tê liệt.',21,8,20,'Lôi Quang Châu|Song Lôi Nhất Khí|Hồng Liên Lôi Nhãn|Thiên Phạt Cửu Châu'],
 ['heavy','Trọng kiếm','Quét một vòng quanh thân, đẩy lùi và phá thế.',17,7,6,'Hắc Nham Kiếm|Phá Giang Điệp Lãng|Đoạn Nhạc Cự Kiếm|Trấn Sơn Huyền Thiết'],
 ['halberd','Cổ kích','Móc kẻ địch về trước mặt rồi hút sinh lực.',21,8,14,'Tịch Thủy Kích|Song Giao Truy Ảnh|La Sát Họa Kích|Hải Môn Toái Giáp'],
 ['seal','Công phù','Thả bùa nổ chậm vào vị trí đã nhắm.',11,4,19,'Hỏa Phù Thanh Mộc|Điệp Lôi Linh Phù|Chu Sa Phần Hồn|Thiên Hỏa Phong Lục'],
 ['jade','Hộ thân ngọc','Tạo khiên mỏng và hồi máu tức thì.',14,10,0,'Bình An Khấu|Nguyệt Lộ Liên Hoàn|Huyết Ngọc Hồi Tâm|Ngũ Hồ Tịnh Bích'],
 ['bell','Kim chung','Dội âm đẩy lùi địch và giảm sát thương.',18,10,6,'Chuông Đồng Cổ|Phạm Âm Nhị Hưởng|Minh Tâm Huyết Chung|Thái Hư Phạn Chung'],
 ['aegis','Linh thuẫn','Dựng khiên dày, chịu giảm tốc trong lúc giữ khiên.',17,10,0,'Mây Che Núi|Hồi Phong Thuẫn|Liệt Dương Giáp Thuẫn|Huyền Quy Trấn Môn'],
 ['tower','Bảo tháp','Tạo vùng trú ẩn, hồi máu khi ở dưới tháp.',25,14,6,'Tháp Tùng Xanh|Song Đăng Tháp|Tử Phủ Linh Tháp|Cửu Tầng Phù Đồ'],
 ['armor','Linh giáp','Giảm sát thương, tiếp sức cho đòn chém khi đang mặc giáp.',18,12,0,'Thiết Lân Y|Ngân Tàm Liên Giáp|Sát Khí Chiến Bào|Huyền Thiên Long Khải'],
 ['ward','Hộ thể pháp châu','Chặn một đòn đánh hoặc đỡ một đợt thiên lôi đã nhắm.',23,15,0,'Tàng Phong Châu|Song Hàm Minh Nguyệt|Huyết Phách Định Tâm|Vô Lượng Hộ Linh'],
 ['mirror','Phản kích kính','Phản một phần sát thương nhận được về kẻ tấn công.',19,11,0,'Thủy Kính|Hồi Ảnh Đồng Tâm|Cổ Kính Phản Tà|Thái Cực Âm Dương'],
 ['focus','Tụ linh châu','Tăng tốc nhập định khi ở gần vị trí phát động.',12,16,7,'Mộc Tức Châu|Tịnh Khí Song Hoàn|Hồng Mông Linh Nhãn|Tinh Hà Tụ Khí'],
 ['compass','La bàn','Dò linh mạch gần nhất chưa khai mở và chỉ hướng.',7,4,0,'Tầm Long Bàn|Sơn Hải Song Châm|Huyền Cơ Tầm Mạch|Chu Thiên Bắc Đẩu'],
 ['bag','Túi càn khôn','Hút linh thạch từ quái tự tay hạ trong thời gian hiệu lực.',15,14,0,'Túi Vải Thô|Kim Ti Hồi Phúc|Càn Khôn Nạp Bảo|Vạn Hóa Phúc Đại'],
 ['ring','Nạp giới','Tích linh lực rồi trả dần sau một khoảng trễ.',21,13,0,'Nhẫn Hồi Khí|Song Vân Tích Thủy|Ma Tâm Nạp Giới|Thái Hư Nội Cảnh'],
 ['pot','Đan lô','Đổi hai linh thảo lấy Tụ Khí Đan. Lò chỉ tốn nguyên liệu một lần.',12,9,0,'Lô Hương Quế|Hồi Xuân Song Hỏa|Xích Luyện Đan Lô|Cửu Chuyển Đan Đỉnh'],
 ['plate','Trận bàn','Tăng uy lực pháp thuật khi đứng trong trận.',19,13,7,'Thanh Phong Bàn|Song Cực Đồ|Tinh Huyết Pháp Trì|Thiên Cương Địa Sát'],
 ['pet','Linh thú túi','Gọi linh ảnh đuổi cắn và níu chân địch gần nhất.',18,9,21,'Túi Linh Miêu|Song Hồ Nguyệt Dạ|Tàng Lang Huyết Ấn|Vạn Thú Sơn Hà'],
 ['urn','Tịnh bình','Chữa thương, hồi linh lực và tịnh tâm.',17,15,0,'Lộ Thủy Bình|Song Liên Tịnh Thủy|Cam Lộ Hoàn Sinh|Tịnh Thế Ngọc Bình'],
 ['chain','Khóa linh liên','Kéo ba kẻ địch về một điểm rồi làm chậm.',17,9,18,'Thiết Tâm Liên|Song Hoàn Phược Hổ|Nhiếp Hồn Hồng Tỏa|Tù Thiên Xích'],
 ['banner','Trấn hồn phiên','Dựng cờ trấn áp khiến đối thủ khó ra đòn.',20,10,14,'Hoàng Sa Kỳ|Song Phách Linh Phiên|Chiêu Hồn Huyết Kỳ|Vạn Linh Trấn Hải'],
 ['maze','Huyễn trận','Gom địch, đóng băng chuyển động bên trong mê cung.',24,11,15,'Mê Lâm Trận|Huyền Thủy Điệp Ảnh|Tử Hà Mê Tâm|Thập Phương Huyễn Giới'],
 ['wind','Phong linh ấn','Tạo gió xoáy xô địch ra xa, tăng tốc chạy trong chốc lát.',16,9,8,'Phong Ấn|Song Dực Trục Nguyệt|Bạo Phong Liệt Không|Vân Hải Tật Phong'],
 ['stop','Định thân phù','Làm bất động một kẻ địch đơn lẻ lâu hơn.',13,8,19,'Khóa Ảnh Phù|Nhị Tinh Định Mệnh|Chu Văn Phược Hồn|Hư Không Định Thân']
 ].map(([id,name,info,mp,cd,range,items],i)=>({id,name,info,mp,cd,range,i,school:i<11?0:i<18?1:i<26?2:3,items:items.split('|')}));
 const catalog=families.flatMap(f=>f.items.map((name,k)=>{
   const level=[f.i%3,2+(f.i%3),4+(f.i%3),6+(f.i%3)][k],mode=modes[k];
   return {id:f.id+'-'+k,name,k,f,level,mp:Math.ceil(f.mp*mode[2]),cd:Math.ceil(f.cd*mode[3]),power:mode[4],price:8+5*level*(level+1),model:'dao'+f.id}
 }));
 const manuals=[
   ['Mộc Dưỡng Tâm','Chủ tu','Mộc',0,'Tốc độ tụ khí','train',.11],
   ['Huyền Thiết Cốt','Luyện thể','Kim',0,'Sinh lực tối đa','life',.12],
   ['Thương Hải Thức','Thần thức','Thủy',1,'Linh lực tối đa','mind',.14],
   ['Đạp Vân Bộ','Thân pháp','Thổ',1,'Tốc độ di chuyển','speed',.07],
   ['Tĩnh Lôi Ngự','Phòng ngự','Kim',2,'Giảm sát thương','armor',.075],
   ['Liệt Hỏa Trảm','Chiến đấu','Hỏa',1,'Sát thương vũ khí','sword',.12],
   ['Thanh Tuyền Chú','Hỗ trợ','Thủy',2,'Hồi linh lực','regen',.22],
   ['Tử Điện Quyết','Bí thuật','Hỏa',3,'Sát thương thuật pháp','spell',.14],
   ['Kiếm Tâm Thông','Thần thông','Kim',4,'Uy lực pháp bảo','relic',.15]
 ].map(([name,kind,element,gate,desc,id,rate],i)=>({id,name,kind,element,gate,desc,rate,root:i<3?-1:[0,1,2,0,1,2][i-3]}));
 const laws=[
   ['Kim','armor',.03],['Mộc','train',.08],['Thủy','regen',.12],['Hỏa','spell',.08],['Thổ','life',.08],
   ['Phong','speed',.05],['Lôi','relic',.09],['Băng','freeze',.5],['Không gian','range',1],
   ['Thời gian','recast',.05],['Sinh mệnh','drain',.04],['Kiếm đạo','sword',.09]
 ];
 const lawText=['Giảm sát thương 3%','Tụ khí +8%','Hồi linh lực +12%','Sát thương phép +8%','Sinh lực +8%','Tốc độ +5%','Pháp bảo +9%','Làm chậm 0,5 giây','Tầm đánh +1 m','Giảm 5% hồi pháp bảo','Hút máu 4%','Vũ khí +9%'];
 const suits=[
   ['Phàm nhân','a38d72','484344','c89a65'],['Ngoại môn','99aca4','1c424b','c8a665'],['Nội môn','efe9d9','2b685e','daa35d'],
   ['Thân truyền','bfdade','213854','f1ba70'],['Trưởng lão','d6c7b0','663d34','ecab55'],['Tông chủ','faf0ce','4d2737','f8c968'],
   ['Tán tu','709280','233447','aa9878'],['Kiếm tu','e5eef6','1a3b57','b9d9f9'],['Hành giả','85727a','3f2c39','d19964'],
   ['Đan sư','b4d5b1','174d4c','f1b276'],['Hoàng tộc','922d30','351c2d','ffce61'],['Tiên nhân','d6e9ed','58517c','ffe7bb']
 ];
 const weapons=[
   ['Trường kiếm',0,1,0,'Linh hoạt · Ba đường kiếm liên hoàn','jian'],
   ['Trọng kiếm',1,1.25,-1.3,'Tầm gần · Hất lùi và tăng uy lực','heavy'],
   ['Linh thương',2,.94,3.9,'Đâm thẳng · Chỉ trúng địch phía trước','spear'],
   ['Cổ kích',3,1.03,1.5,'Móc địch về phía mình','halberd'],
   ['Song đao',1,.89,-2,'Hút sinh lực khi áp sát','knife'],
   ['Linh cung',2,.81,15,'Mũi tên theo hướng nhìn · Tầm hẹp','bow']
 ];
 return {catalog,families,modes,grades,gates,gateNames,schools,manuals,laws,lawText,suits,weapons}
})();
