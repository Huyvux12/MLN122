export class LandmarkInfoUI {
  constructor(player, input, world) {
    this.player = player;
    this.input = input;
    this.landmarks = world.landmarks;
    this.active = null;
    this.isOpen = false;
    this.wasInputEnabled = false;

    this.button = document.createElement('button');
    this.button.id = 'landmark-info-btn';
    Object.assign(this.button.style, {
      position: 'fixed', left: '50%', bottom: '100px', transform: 'translateX(-50%)',
      padding: '12px 22px', font: '700 1rem inherit', color: '#f7f3e8',
      background: '#6d7880', border: '3px solid #2c3038', borderRadius: '12px',
      boxShadow: '4px 4px 0 rgba(44,48,56,.55)', cursor: 'pointer', zIndex: '16', display: 'none',
    });
    this.button.addEventListener('click', () => this.open());
    document.body.appendChild(this.button);

    this.modal = document.createElement('section');
    this.modal.id = 'landmark-info-modal';
    Object.assign(this.modal.style, {
      position: 'fixed', inset: '0', display: 'none', alignItems: 'center', justifyContent: 'center',
      padding: '24px', background: 'rgba(44,48,56,.58)', backdropFilter: 'blur(3px)', zIndex: '30',
    });

    const card = document.createElement('article');
    Object.assign(card.style, {
      position: 'relative', width: 'min(760px, 94vw)', maxHeight: '90vh', overflowY: 'auto',
      padding: '26px', background: '#f7f3e8', color: '#2c3038', border: '3px solid #2c3038',
      borderRadius: '18px', boxShadow: '7px 7px 0 rgba(44,48,56,.55)', textAlign: 'center',
    });
    this.closeButton = document.createElement('button');
    this.closeButton.type = 'button';
    this.closeButton.textContent = '×';
    this.closeButton.title = 'Đóng (Esc)';
    Object.assign(this.closeButton.style, {
      position: 'absolute', top: '10px', right: '14px', border: '0', background: 'transparent',
      color: '#2c3038', fontSize: '2rem', lineHeight: '1', cursor: 'pointer',
    });
    this.title = document.createElement('h2');
    this.title.style.margin = '0 34px 10px';
    this.description = document.createElement('p');
    this.description.style.margin = '0 auto 18px';
    this.description.style.maxWidth = '560px';
    this.description.style.lineHeight = '1.55';
    this.image = document.createElement('img');
    this.image.alt = '';
    Object.assign(this.image.style, {
      display: 'none', width: '100%', maxHeight: '55vh', objectFit: 'contain',
      borderRadius: '10px', border: '2px solid #2c3038', background: '#d4c9b0',
    });
    this.imageNote = document.createElement('p');
    Object.assign(this.imageNote.style, {
      margin: '0', padding: '18px', border: '2px dashed #6d7880', borderRadius: '10px',
      color: '#5a4e44', fontSize: '.92rem', lineHeight: '1.45',
    });
    this.closeButton.addEventListener('click', () => this.close());
    this.image.addEventListener('load', () => {
      this.image.style.display = 'block';
      this.imageNote.style.display = 'none';
    });
    this.image.addEventListener('error', () => {
      this.image.style.display = 'none';
      this.imageNote.style.display = 'block';
    });
    card.append(this.closeButton, this.title, this.description, this.image, this.imageNote);
    this.modal.appendChild(card);
    this.modal.addEventListener('click', (event) => {
      if (event.target === this.modal) this.close();
    });
    document.body.appendChild(this.modal);

    window.addEventListener('keydown', (event) => {
      if (event.code === 'Escape' && this.isOpen) this.close();
      if (event.code === 'KeyI' && this.active && !this.isOpen) this.open();
    });
  }

  update() {
    if (this.isOpen || !this.input.enabled) {
      this.button.style.display = 'none';
      return;
    }

    const pos = this.player.group.position;
    let closest = null;
    let closestD2 = Infinity;
    for (const landmark of this.landmarks) {
      const dx = pos.x - landmark.x;
      const dz = pos.z - landmark.z;
      const d2 = dx * dx + dz * dz;
      const inZone = landmark.zone
        && pos.x >= landmark.zone.minX && pos.x <= landmark.zone.maxX
        && pos.z >= landmark.zone.minZ && pos.z <= landmark.zone.maxZ;
      if ((inZone || d2 <= landmark.radius * landmark.radius) && d2 < closestD2) {
        closest = landmark;
        closestD2 = d2;
      }
    }
    this.active = closest;
    this.button.style.display = closest ? 'block' : 'none';
    if (closest) this.button.textContent = `Tìm hiểu: ${closest.title} (I)`;
  }

  open() {
    if (!this.active || this.isOpen) return;
    this.isOpen = true;
    this.wasInputEnabled = this.input.enabled;
    this.input.enabled = false;
    this.input.keys.clear();
    this.button.style.display = 'none';
    this.title.textContent = this.active.title;
    this.description.textContent = this.active.description;
    this.image.alt = `Ảnh trình bày: ${this.active.title}`;
    this.image.style.display = 'none';
    this.imageNote.style.display = 'block';
    this.imageNote.textContent = `Chưa có ảnh. Thêm file “${this.active.image.split('/').pop()}” vào public/presentations/.`;
    this.image.src = this.active.image;
    this.modal.style.display = 'flex';
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.modal.style.display = 'none';
    this.input.enabled = this.wasInputEnabled;
    this.input.keys.clear();
  }
}
