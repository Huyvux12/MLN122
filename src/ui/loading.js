// Màn hình bắt đầu + nút nhạc nền (nút chỉ hiện nếu có file assets/music.mp3)
export function initUI(input, onStart = () => {}) {
  const overlay = document.getElementById('overlay');
  const startBtn = document.getElementById('start-btn');
  const musicBtn = document.getElementById('music-btn');
  const hint = document.getElementById('hint');
  const sessionFields = document.createElement('div');
  Object.assign(sessionFields.style, { display: 'grid', gap: '10px', margin: '0 auto 20px', maxWidth: '340px', textAlign: 'left' });
  const makeField = (labelText, value, placeholder, maxLength) => {
    const label = document.createElement('label');
    label.textContent = labelText;
    Object.assign(label.style, { display: 'grid', gap: '5px', fontSize: '.9rem', fontWeight: '600' });
    const field = document.createElement('input');
    field.value = value;
    field.placeholder = placeholder;
    field.maxLength = maxLength;
    Object.assign(field.style, { width: '100%', padding: '9px 11px', font: 'inherit', color: '#2c3038', background: '#fffdf5', border: '2px solid #2c3038', borderRadius: '8px' });
    label.appendChild(field);
    sessionFields.appendChild(label);
    return field;
  };
  const playerName = makeField('Tên hiển thị', '', 'Ví dụ: Minh', 18);
  const roomCode = makeField('Mã phòng', 'lop-triet', '', 24);
  startBtn.before(sessionFields);

  startBtn.addEventListener('click', () => {
    overlay.classList.add('hidden');
    input.enabled = true;
    onStart({ name: playerName.value, room: roomCode.value });
    hint.classList.add('show');
    setTimeout(() => hint.classList.remove('show'), 6000);
  });

  let audio = null;
  const toggle = () => {
    if (!audio) {
      audio = new Audio('assets/music.mp3');
      audio.loop = true;
      audio.volume = 0.45;
    }
    if (audio.paused) {
      audio.play().catch(() => {});
      musicBtn.classList.add('on');
    } else {
      audio.pause();
      musicBtn.classList.remove('on');
    }
  };

  fetch('assets/music.mp3', { method: 'HEAD' })
    .then((r) => {
      const type = r.headers.get('content-type') || '';
      if (r.ok && type.includes('audio')) {
        musicBtn.hidden = false;
        musicBtn.addEventListener('click', toggle);
      }
    })
    .catch(() => {});
}
