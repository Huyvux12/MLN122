export class ViewModeUI {
  constructor(rig) {
    this.rig = rig;
    this.button = document.createElement('button');
    this.button.id = 'view-mode-btn';
    this.button.type = 'button';
    this.button.title = 'Chuyển giữa góc nhìn thứ nhất và thứ ba';
    Object.assign(this.button.style, {
      position: 'fixed', top: '58px', right: '18px', padding: '8px 12px',
      font: '700 .88rem inherit', color: '#2c3038', background: '#f7f3e8',
      border: '2px solid #2c3038', borderRadius: '9px', boxShadow: '3px 3px 0 rgba(44,48,56,.45)',
      cursor: 'pointer', zIndex: '6',
    });
    this.button.addEventListener('click', () => {
      this.rig.toggleView();
      this.render();
    });
    document.body.appendChild(this.button);
    this.render();
  }

  render() {
    this.button.textContent = this.rig.firstPerson
      ? 'Góc nhìn: thứ nhất'
      : 'Góc nhìn: thứ ba';
  }
}
