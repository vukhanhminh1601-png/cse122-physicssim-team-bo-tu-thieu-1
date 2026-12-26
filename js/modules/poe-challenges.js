/**
 * js/modules/poe-challenges.js
 * Câu hỏi dự đoán theo chu trình sư phạm POE (Predict – Observe – Explain) cho cả 6 chương.
 */

const BY_SIM = {
  'sim-mech-1': {
    id: 'poe-mech-1',
    question: 'Tại điểm cao nhất trên quỹ đạo ném xiên (góc 45°), vectơ gia tốc trọng trường g⃗ (mũi tên đỏ) hướng thế nào?',
    options: ['Bằng 0', 'Hướng thẳng đứng lên trên', 'Luôn hướng thẳng đứng xuống dưới', 'Cùng chiều vận tốc v⃗'],
    correctIndex: 2,
    explanation: 'Trọng trường luôn hướng xuống với độ lớn g ≈ 9.81 m/s² tại mọi vị trí (kể cả đỉnh quỹ đạo nơi v_y = 0).'
  },
  'sim-mech-3': {
    id: 'poe-mech-3',
    question: 'Khi có lực cản không khí (k > 0), so với quỹ đạo chân không thì nhánh đi xuống của vật sẽ ra sao?',
    options: ['Đối xứng hệt nhánh lên', 'Dốc hơn và tầm xa giảm đáng kể', 'Bay xa hơn nhờ quán tính', 'Không đổi độ cao cực đại'],
    correctIndex: 1,
    explanation: 'Lực cản ngược chiều chuyển động làm mất cơ năng liên tục nên quỹ đạo bóng mờ chân không luôn cao và xa hơn quỹ đạo thật.'
  },
  'sim-mech-4': {
    id: 'poe-mech-4',
    question: 'Nếu tăng khối lượng vật m gấp đôi (giữ nguyên góc nghiêng α và hệ số ma sát μ_s, μ_k), gia tốc trượt a sẽ thay đổi thế nào?',
    options: ['Tăng gấp đôi', 'Giảm một nửa', 'Không thay đổi', 'Vật dừng lại ngay'],
    correctIndex: 2,
    explanation: 'Do a = g(sin α − μ_k·cos α), khối lượng m đã triệt tiêu ở cả tử và mẫu!'
  },
  'sim-thermo-4': {
    id: 'poe-thermo-4',
    question: 'Trong quá trình ĐOẠN NHIỆT (Q = 0), nếu ta nén nhanh piston (giảm thể tích V), nhiệt độ khí T sẽ biến thiên thế nào?',
    options: ['Giảm xuống vì thể tích nhỏ', 'Không đổi', 'Tăng lên theo T·V^(γ−1) = const', 'Chỉ đổi áp suất p'],
    correctIndex: 2,
    explanation: 'Công nén truyền toàn bộ vào nội năng (ΔU = A > 0) khiến các phân tử va chạm nhanh hơn và nhiệt độ tăng vọt.',
    verifyParams: { process: 'adiabatic', volume: 5 }
  },
  'sim-thermo-5': {
    id: 'poe-thermo-5',
    question: 'Động cơ Carnot làm việc giữa T₁ = 600 K và T₂ = 300 K có hiệu suất lý thuyết tối đa bao nhiêu?',
    options: ['25%', '50%', '75%', '100%'],
    correctIndex: 1,
    explanation: 'H = 1 − T₂/T₁ = 1 − 300/600 = 0.5 = 50%. Giảm T₂ hoặc tăng T₁ mới tăng được hiệu suất.'
  },
  'sim-elec-1': {
    id: 'poe-elec-1',
    question: 'Khi chuyển mạch từ Nối tiếp sang Song song (giữ nguyên U, R, R_đèn), độ sáng bóng đèn sẽ thế nào?',
    options: ['Tối đi vì dòng chia đôi', 'Không đổi', 'Sáng hơn nhiều vì đèn nhận trọn điện áp U_ngoài', 'Đèn tắt hẳn'],
    correctIndex: 2,
    explanation: 'Ở mạch song song, U_đèn = U_ngoài nên công suất đèn P = U²/R_đèn lớn hơn rõ rệt so với khi phải chia áp trong mạch nối tiếp.',
    verifyParams: { topology: 'parallel' }
  },
  'sim-mag-3': {
    id: 'poe-mag-3',
    question: 'Hạt electron chuyển động tròn trong từ trường đều dưới tác dụng lực Lorentz F⃗_L. Công của lực Lorentz làm động năng hạt thay đổi ra sao?',
    options: ['Tăng dần', 'Giảm dần', 'Không đổi (A = 0)', 'Biến thiên điều hòa'],
    correctIndex: 2,
    explanation: 'Vì F⃗_L = q(v⃗ × B⃗) luôn vuông góc với vectơ vận tốc v⃗ nên lực Lorentz không sinh công, chỉ đổi hướng chuyển động.'
  },
  'sim-opt-2': {
    id: 'poe-opt-2',
    question: 'Khi chiếu chùm ánh sáng trắng qua lăng kính thủy tinh, tia sáng màu nào bị lệch NHIỀU nhất về phía đáy?',
    options: ['Tia Đỏ (660 nm)', 'Tia Lục (530 nm)', 'Tia Tím (410 nm)', 'Mọi màu lệch như nhau'],
    correctIndex: 2,
    explanation: 'Theo công thức Cauchy, bước sóng càng ngắn thì chiết suất n(λ) càng lớn nên tia tím bị khúc xạ mạnh nhất.'
  },
  'sim-wave-3': {
    id: 'poe-wave-3',
    question: 'Sóng dừng hai đầu cố định có n = 3 bụng sóng thì trên dây có tổng cộng bao nhiêu NÚT sóng đứng yên?',
    options: ['2 nút', '3 nút', '4 nút', '6 nút'],
    correctIndex: 2,
    explanation: 'Số nút sóng trên dây hai đầu cố định luôn bằng n + 1 = 3 + 1 = 4 nút (kể cả 2 đầu dây).'
  },
  'sim-wave-5': {
    id: 'poe-wave-5',
    question: 'Khi 2 nguồn sóng mặt nước dao động NGƯỢC PHA (Δφ = 180°), điểm nằm trên đường trung trực (d₁ = d₂) sẽ là gì?',
    options: ['Cực đại giao thoa', 'Cực tiểu giao thoa (đứng yên)', 'Biên độ tăng gấp 4', 'Không xác định'],
    correctIndex: 1,
    explanation: 'Tại d₁ = d₂, hai sóng ngược pha triệt tiêu lẫn nhau hoàn toàn nên đường trung trực là một vân cực tiểu.'
  }
};

const BY_TOPIC = {
  't-mechanics': BY_SIM['sim-mech-1'],
  't-thermo': BY_SIM['sim-thermo-4'],
  't-electric': BY_SIM['sim-elec-1'],
  't-magnetism': BY_SIM['sim-mag-3'],
  't-optics': BY_SIM['sim-opt-2'],
  't-waves': BY_SIM['sim-wave-3']
};

export function getPoeChallenge(topicId, simId) {
  return BY_SIM[simId] || BY_TOPIC[topicId] || BY_TOPIC['t-mechanics'];
}
