// Bảng addon (Controls, Actions, Interactions, Accessibility) đặt bên phải thay vì dưới đáy:
// Storybook thu khung xem về vừa chỗ trống, bảng ở dưới làm khung thấp hơn 500px nên story điện thoại
// hiện nhầm giao diện "màn thấp" (Đã thử 04/12: S23 dọc 671 → khung còn 478px ở cửa sổ cao 900).
import { addons } from 'storybook/manager-api';
addons.setConfig({ layout: { panelPosition: 'right' } }); // Storybook 11.0.2 đọc userConfig.layout (manager-api getInitialOptions)
