/**
 * js/modules/realworld-apps.js
 * Ứng dụng thực tế trong đời sống & kỹ thuật cho trọn bộ 30 ví dụ 3D (6 chương × 5 ví dụ).
 */

export const BY_SIM = {
  // 1. Cơ học (5 ví dụ)
  'sim-mech-1': {
    title: 'Thể thao & hệ thống phun nước chữa cháy / tưới tiêu',
    detail: 'Vận động viên đẩy tạ, ném lao, sút bóng và kỹ sư thiết kế vòi phun nước chữa cháy hoặc hệ thống tưới nông nghiệp thường căn góc gần 45° để đạt tầm bay xa tối đa.',
    tags: ['⚽ Thể thao', '🚒 Chữa cháy', '🌱 Tưới tiêu']
  },
  'sim-mech-2': {
    title: 'Hàng không vũ trụ & xe tự hành Mặt Trăng',
    detail: 'Giúp tính quỹ đạo tiếp đất cho tàu vũ trụ và thiết kế bộ đồ du hành, xe Lunar Rover ở nơi có trọng lực yếu hơn Trái Đất 6 lần (cú đánh golf trên Mặt Trăng bay xa vượt trội).',
    tags: ['🚀 Vũ trụ', '🌕 Lunar Rover']
  },
  'sim-mech-3': {
    title: 'Khí động học ô tô, máy bay, drone & cầu lông',
    detail: 'Giải thích vì sao quả cầu lông rơi rất dốc ở cuối quỹ đạo; là cơ sở thiết kế hình dáng khí động học cho ô tô/máy bay và tính quỹ đạo thả hàng cứu trợ bằng dù.',
    tags: ['✈️ Khí động học', '🏸 Cầu lông', '🪂 Thả dù']
  },
  'sim-mech-4': {
    title: 'Máng trượt thoát hiểm máy bay & phanh xe xuống dốc',
    detail: 'Ứng dụng trong thiết kế cầu trượt thoát hiểm, băng chuyền đổ hàng và tính khoảng cách phanh an toàn khi xe xuống dốc trời mưa (hệ số ma sát giảm mạnh).',
    tags: ['🛝 Thoát hiểm', '🚗 Phanh xe', '🏭 Băng chuyền']
  },
  'sim-mech-5': {
    title: 'Độ dốc hầm gửi xe, đường đèo & đế giày chống trượt',
    detail: 'Quy định độ dốc tối đa của hầm chung cư, đường đèo và thiết kế rãnh gai lốp xe, đế giày leo núi nhằm đảm bảo lực ma sát nghỉ đủ lớn giữ vật đứng yên an toàn.',
    tags: ['🏗️ Xây dựng', '🛞 Lốp xe', '👟 Chống trượt']
  },

  // 2. Nhiệt học (5 ví dụ)
  'sim-thermo-1': {
    title: 'Nồi áp suất & an toàn lốp xe mùa nắng nóng',
    detail: 'Nồi áp suất đậy kín (thể tích không đổi) đun nóng giúp áp suất tăng cao để nước sôi trên 100°C làm mềm thức ăn nhanh. Tương tự, bơm lốp xe quá căng vào mùa hè rất dễ nổ lốp.',
    tags: ['🍲 Nồi áp suất', '⚠️ An toàn lốp xe']
  },
  'sim-thermo-2': {
    title: 'Khinh khí cầu & kỳ sinh công của động cơ đốt trong',
    detail: 'Đốt nóng khí trong khinh khí cầu làm khí giãn nở nhẹ hơn để bay lên; khí cháy giãn nở đẩy piston trong động cơ xe máy, ô tô tạo chuyển động quay bánh xe.',
    tags: ['🎈 Khinh khí cầu', '🏎️ Động cơ ô tô']
  },
  'sim-thermo-3': {
    title: 'Bơm xe đạp, ống tiêm y tế & nhịp hít thở của phổi',
    detail: 'Hoạt động của bơm tay, ống tiêm, bình khí nén thợ lặn và chính cơ chế hô hấp: khi cơ hoành hạ xuống làm tăng thể tích phổi, áp suất giảm giúp hút không khí vào.',
    tags: ['🫁 Hô hấp', '💉 Ống tiêm', '🤿 Khí nén']
  },
  'sim-thermo-4': {
    title: 'Bảo quản lạnh sâu, Nitơ lỏng & máy chụp MRI',
    detail: 'Ứng dụng công nghệ Cryogenics để sản xuất Nitơ lỏng (77 K), hóa lỏng khí LNG vận chuyển đường biển, bảo quản tế bào/vaccine và làm mát nam châm siêu dẫn trong máy MRI.',
    tags: ['🧊 Nitơ lỏng', '🏥 Máy MRI', '🚢 Khí LNG']
  },
  'sim-thermo-5': {
    title: 'Nhà máy nhiệt điện, điều hòa nhiệt độ & tủ lạnh',
    detail: 'Chu trình Carnot là chuẩn giới hạn hiệu suất tối đa để kỹ sư tối ưu tuabin nhiệt điện, động cơ ô tô và chạy ngược chu trình nhằm chế tạo máy lạnh, tủ lạnh và bơm nhiệt.',
    tags: ['🏭 Nhiệt điện', '❄️ Điều hòa & Tủ lạnh']
  },

  // 3. Điện học (5 ví dụ)
  'sim-elec-1': {
    title: 'Hệ thống điện 12V ô tô, xe máy & mạch đèn LED',
    detail: 'Ắc quy 12V cấp điện cho đèn pha, xi-nhan, cảm biến; kỹ sư dùng định luật Ohm để tính điện trở hạn dòng bảo vệ đèn LED và chọn tiết diện dây dẫn an toàn.',
    tags: ['🚘 Điện ô tô 12V', '💡 Đèn LED']
  },
  'sim-elec-2': {
    title: 'Dây đồng dẫn điện & tay cầm kìm/tua-vít bọc cao su',
    detail: 'Kim loại như đồng, nhôm có electron tự do nên dẫn điện rất tốt (dùng làm lõi dây dẫn). Gỗ khô và cao su hầu như không có electron tự do nên được dùng bọc cách điện để bảo vệ an toàn.',
    tags: ['🔌 Lõi đồng', '🧤 Cách điện', '🛡️ An toàn']
  },
  'sim-elec-3': {
    title: 'Hệ thống đèn nhà (song song) & dây đèn nháy (nối tiếp)',
    detail: 'Bóng đèn trong nhà luôn mắc song song để nếu 1 bóng cháy thì các bóng khác vẫn sáng bình thường. Mắc nối tiếp kiểu đèn nháy cổ chỉ cần 1 bóng đứt là tắt cả chuỗi.',
    tags: ['🏠 Đèn gia đình', '💡 Song song', '🎄 Nối tiếp']
  },
  'sim-elec-4': {
    title: 'Pin dự phòng, đèn pin & pack pin xe điện EV',
    detail: 'Ghép nối tiếp nhiều cell pin để tăng điện áp (như pin 18V máy khoan, 400V xe điện). Ghép song song để tăng dung lượng giúp thời gian sử dụng dài gấp đôi, gấp ba.',
    tags: ['🔋 Pin dự phòng', '🚗 Pin xe EV', '🔦 Đèn pin']
  },
  'sim-elec-5': {
    title: 'Lưới điện xoay chiều AC 50Hz & Đèn cảnh báo / cấp cứu',
    detail: 'Điện lưới gia đình dùng dòng xoay chiều AC vì dễ truyền tải đi xa bằng máy biến áp. Ở mạch AC, 2 LED ngược chiều sáng luân phiên tạo hiệu ứng nhấp nháy đỏ–xanh như đèn cảnh báo.',
    tags: ['⚡ Điện lưới AC', '🚨 Đèn cảnh báo', '🔋 Nguồn DC']
  },

  // 4. Từ học (5 ví dụ)
  'sim-mag-1': {
    title: 'La bàn hàng hải & cảm biến từ kế trên smartphone',
    detail: 'Trái Đất là một nam châm khổng lồ — kim la bàn và cảm biến Magnetometer trong điện thoại tự định hướng theo đường sức từ Trái Đất để chỉ hướng trên Google Maps.',
    tags: ['🧭 La bàn', '📱 Cảm biến bản đồ']
  },
  'sim-mag-2': {
    title: 'Nam châm điện, khóa cửa thẻ từ & van máy giặt',
    detail: 'Khi cấp điện, ống dây hút lõi sắt để mở van cấp nước máy giặt, chốt khóa cửa khách sạn, vận hành chuông cửa điện và cần cẩu nâng sắt phế liệu.',
    tags: ['🔐 Khóa từ', '🧺 Van điện từ', '🏗️ Cần cẩu từ']
  },
  'sim-mag-3': {
    title: 'Máy gia tốc Cyclotron y tế & máy khối phổ phân tích',
    detail: 'Cyclotron dùng lực Lorentz tạo đồng vị chụp PET/xạ trị ung thư; máy khối phổ tách và nhận diện chính xác chất hóa học, xét nghiệm doping nhờ bán kính quỹ đạo R.',
    tags: ['🏥 Xạ trị / PET', '🧪 Máy khối phổ']
  },
  'sim-mag-4': {
    title: 'Cực quang (Aurora) & lò phản ứng nhiệt hạch Tokamak',
    detail: 'Từ trường Trái Đất bẫy hạt gió Mặt Trời chạy xoắn ốc về 2 cực tạo nên cực quang và che chắn bức xạ. Lò nhiệt hạch ITER dùng chính bẫy từ này để nhốt plasma siêu nóng.',
    tags: ['🌌 Cực quang', '⚛️ Lò nhiệt hạch']
  },
  'sim-mag-5': {
    title: 'Động cơ điện xe EV, loa nghe nhạc & tàu đệm từ Maglev',
    detail: 'Đảo chiều dòng điện liên tục làm đổi chiều cực từ, tạo lực đẩy/kéo quay rotor trong quạt điện, ô tô điện, rung màng loa phát nhạc và nâng/đẩy tàu siêu tốc Maglev.',
    tags: ['🚙 Xe điện EV', '🔊 Loa âm thanh', '🚄 Tàu Maglev']
  },

  // 5. Quang học (5 ví dụ)
  'sim-opt-1': {
    title: 'Ống nhòm, kính ngắm DSLR & máy đo trắc địa',
    detail: 'Lăng kính bẻ hướng tia sáng chuẩn xác giúp ống nhòm và kính tiềm vọng thu gọn đường truyền quang học, đồng thời dựng thẳng ảnh trong ống ngắm máy ảnh chuyên nghiệp.',
    tags: ['🔭 Ống nhòm', '📷 Máy ảnh DSLR']
  },
  'sim-opt-2': {
    title: 'Cầu vồng sau mưa & máy quang phổ phân tích hóa học',
    detail: 'Hàng triệu giọt nước mưa đóng vai trò như lăng kính nhỏ tạo cầu vồng. Máy quang phổ tách ánh sáng để phân tích thành phần ngôi sao và kiểm định độ tinh khiết thực phẩm.',
    tags: ['🌈 Cầu vồng', '🔬 Quang phổ kế']
  },
  'sim-opt-3': {
    title: 'Cáp quang Internet, nội soi y tế & chế tác kim cương',
    detail: 'Phản xạ toàn phần là lõi công nghệ cáp quang biển/FTTH truyền dữ liệu siêu tốc ít suy hao, ống nội soi dạ dày, và lý do kim cương cắt giác lấp lánh rực rỡ.',
    tags: ['🌐 Cáp quang FTTH', '🏥 Nội soi', '💎 Kim cương']
  },
  'sim-opt-4': {
    title: 'Khúc xạ kế đo độ ngọt mật ong & độ mặn nước biển',
    detail: 'Giải thích hiện tượng chiếc đũa gãy khúc trong cốc nước và đáy hồ có vẻ cạn hơn thực tế; ngành thực phẩm dùng khúc xạ kế (Refractometer) để kiểm tra nồng độ đường/muối.',
    tags: ['🍯 Đo độ ngọt', '🌊 Đo độ mặn']
  },
  'sim-opt-5': {
    title: 'Ống kính máy ảnh khử viền tím & công nghệ đĩa Blu-ray',
    detail: 'Do tia tím bị khúc xạ mạnh nhất, kỹ sư phải ghép nhiều lớp thấu kính để khử quang sai viền tím trên camera điện thoại và dùng laser tím 405 nm ghi dữ liệu mật độ cao lên Blu-ray.',
    tags: ['📸 Chống viền tím', '💿 Laser Blu-ray']
  },

  // 6. Sóng (5 ví dụ)
  'sim-wave-1': {
    title: 'Sóng địa chấn (sóng S) & truyền thông Wi-Fi / 5G',
    detail: 'Giúp nhà địa chấn xác định tâm chấn động đất; đồng thời là mô hình trực quan cho sóng ánh sáng, sóng radio, Wi-Fi và 5G (đều dao động vuông góc phương truyền sóng).',
    tags: ['🌍 Địa chấn học', '📶 Wi-Fi / 5G']
  },
  'sim-wave-2': {
    title: 'Loa, micro, siêu âm y tế & sonar dò đáy biển',
    detail: 'Âm thanh hàng ngày là sóng dọc nén–dãn trong không khí; ở tần số siêu âm, nó được dùng để siêu âm thai nhi, dò vết nứt kim loại, cảm biến lùi ô tô và định vị tàu ngầm.',
    tags: ['🩺 Siêu âm y tế', '🚢 Sonar', '🚗 Cảm biến lùi']
  },
  'sim-wave-3': {
    title: 'Nhạc cụ dây (Guitar, Piano) & đĩa xoay lò vi sóng',
    detail: 'Bấm phím đàn làm đổi chiều dài dây L để phát đúng nốt nhạc và hài âm đặc trưng. Trong lò vi sóng, đĩa xoay giúp thức ăn không nằm mãi tại nút sóng (vị trí bị nguội).',
    tags: ['🎸 Nhạc cụ', '🍲 Lò vi sóng']
  },
  'sim-wave-4': {
    title: 'Định hướng tín hiệu Wi-Fi/5G (Beamforming) & Radar',
    detail: 'Bộ phát Wi-Fi nhiều ăng-ten và trạm 5G cố tình phát sóng đồng pha để giao thoa tăng cường, hội tụ tín hiệu mạng mạnh nhất về đúng vị trí điện thoại của người dùng.',
    tags: ['📡 Beamforming', '🛩️ Radar']
  },
  'sim-wave-5': {
    title: 'Tai nghe chống ồn chủ động (ANC — AirPods, Sony...)',
    detail: 'Micro ngoài thu tiếng ồn môi trường rồi chip âm thanh phát ngay sóng ngược pha 180° chồng lên để hai sóng triệt tiêu nhau hoàn toàn, giữ không gian nghe nhạc yên tĩnh.',
    tags: ['🎧 Chống ồn ANC', '🤫 Triệt tiêu ồn']
  }
};

const BY_TYPE = {
  projectile: {
    title: 'Thể thao, tưới tiêu & hàng không vũ trụ',
    detail: 'Tính quỹ đạo ném vật, căn góc phun nước chữa cháy/tưới cây và mô phỏng đường bay trong trường trọng lực có hoặc không có lực cản không khí.',
    tags: ['⚽ Thể thao', '🚀 Hàng không']
  },
  fbd: {
    title: 'An toàn giao thông, xây dựng & băng chuyền',
    detail: 'Phân tích lực tác dụng trên mặt phẳng nghiêng để thiết kế độ dốc hầm xe, máng trượt thoát hiểm và độ bám chống trượt của lốp xe/đế giày.',
    tags: ['🏗️ Xây dựng', '🚗 Giao thông']
  },
  thermo: {
    title: 'Nồi áp suất, động cơ đốt trong & máy lạnh',
    detail: 'Ứng dụng nguyên lý khí lý tưởng và chu trình nhiệt động lực học trong thiết kế động cơ, khinh khí cầu, hệ thống lạnh và bảo quản Cryogenics.',
    tags: ['🏎️ Động cơ', '❄️ Hệ thống lạnh']
  },
  circuit: {
    title: 'Mạch điện dân dụng, ô tô & thiết bị điện tử',
    detail: 'Áp dụng định luật Ohm và công suất Joule để thiết kế mạch chiếu sáng, chiết áp điều khiển độ sáng, cầu chì/aptomat bảo vệ và bo mạch điện tử.',
    tags: ['💡 Chiếu sáng', '🔌 An toàn điện']
  },
  magnetism: {
    title: 'La bàn, động cơ điện, y tế & tàu Maglev',
    detail: 'Nguyên lý từ trường và lực Lorentz tạo nên nam châm điện, khóa cửa từ, động cơ xe điện EV, loa âm thanh, máy xạ trị Cyclotron và tàu đệm từ.',
    tags: ['🚙 Xe điện EV', '🏥 Y tế']
  },
  optics: {
    title: 'Cáp quang Internet, máy ảnh & nội soi y tế',
    detail: 'Định luật khúc xạ và phản xạ toàn phần là nền tảng của ống kính máy ảnh, máy quang phổ, kính mắt, nội soi và mạng cáp quang tốc độ cao.',
    tags: ['🌐 Cáp quang', '📸 Quang học']
  },
  waves: {
    title: 'Nhạc cụ, siêu âm y tế, 5G & chống ồn ANC',
    detail: 'Hiểu sóng dừng và giao thoa để chế tạo nhạc cụ, lò vi sóng, thiết bị siêu âm, công nghệ phát Wi-Fi/5G Beamforming và tai nghe chống ồn chủ động.',
    tags: ['🎧 Tai nghe ANC', '🩺 Siêu âm']
  }
};

export function getRealWorldApp(simId, type = 'projectile') {
  return BY_SIM[simId] || BY_TYPE[type] || BY_TYPE.projectile;
}
