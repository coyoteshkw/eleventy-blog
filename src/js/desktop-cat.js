(() => {
  /*
  BY AMY, https://amytrieslife.com/desktop-cat/v1/desktop-cat.js
  */
  const elementName = 'amy-desktop-cat';

  if (customElements.get(elementName)) return;

  const spriteUrl = '/assets/cat-sprite-sheet.png';

  const numberAttribute = (element, name, fallback, minimum, maximum) => {
    const value = Number(element.getAttribute(name));
    return Number.isFinite(value) ? Math.min(maximum, Math.max(minimum, value)) : fallback;
  };

  const poseClassNames = [
    'walking',
    'running',
    'looking',
    'grooming',
    'licking',
    'lying-down',
    'sleeping',
    'alert',
    'stretching',
    'happy',
  ];

  const poseClassByMode = {
    walk: 'walking',
    run: 'running',
    look: 'looking',
    groom: 'grooming',
    lick: 'licking',
    lying: 'lying-down',
    sleep: 'sleeping',
    alert: 'alert',
    stretch: 'stretching',
    happy: 'happy',
  };

  class AmyDesktopCat extends HTMLElement {
    constructor() {
      super();

      this.animationFrame = 0;
      this.lastTimestamp = 0;
      this.modeUntil = 0;
      this.position = 0;
      this.direction = 1;
      this.mode = 'walk';
      this.renderedMode = '';
      this.pointerHovered = false;
      this.lastPetTimestamp = 0;
      this.consecutivePets = 0;
      this._messages = [];
      this.lastMessageIndex = -1;
      this.speechMessageTimer = 0;
      this.speechHideTimer = 0;
      this.motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.handleResize = this.handleResize.bind(this);
      this.tick = this.tick.bind(this);
    }

    connectedCallback() {
      if (this.shadowRoot) return;

      this.upgradeProperty('messages');

      const size = numberAttribute(this, 'size', 96, 48, 192);
      this.speed = numberAttribute(this, 'speed', 42, 10, 140);
      this.catSize = size;
      this.sleepAtNight = this.getAttribute('sleep-at-night') !== 'false';

      const shadow = this.attachShadow({ mode: 'open' });
      shadow.innerHTML = `
        <style>
          :host {
            --amy-cat-size: ${size}px;
            --amy-cat-scale: ${size / 32};
            position: fixed;
            bottom: -6px;
            left: 0;
            z-index: 2147483000;
            display: block;
            width: var(--amy-cat-size);
            height: var(--amy-cat-size);
            pointer-events: none;
            contain: layout style;
          }

          :host([contained]) {
            position: absolute;
          }

          .cat-button {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            padding: 0;
            border: 0;
            outline: 0;
            background: transparent;
            color: inherit;
            cursor: pointer;
            pointer-events: auto;
            -webkit-tap-highlight-color: transparent;
          }

          .cat-button:focus-visible::after {
            position: absolute;
            inset: 5px;
            border: 2px dashed #a3574d;
            border-radius: 12px;
            content: '';
          }

          .sprite-wrap {
            position: absolute;
            bottom: 0;
            left: 50%;
            width: 32px;
            height: 32px;
            transform: translateX(-50%) scale(var(--amy-cat-scale)) scaleX(var(--cat-direction, 1));
            transform-origin: bottom center;
            pointer-events: none;
          }

          .sprite {
            --cat-row: 0px;
            display: block;
            width: 32px;
            height: 32px;
            background-image: url(${JSON.stringify(spriteUrl)});
            background-repeat: no-repeat;
            background-position: 0 var(--cat-row);
            image-rendering: pixelated;
          }

          :host(.looking) .sprite {
            --cat-row: -32px;
            animation: cat-cycle-4 0.85s steps(4) infinite;
          }

          :host(.grooming) .sprite {
            --cat-row: -64px;
            animation: cat-cycle-4 0.9s steps(4) infinite;
          }

          :host(.licking) .sprite {
            --cat-row: -96px;
            animation: cat-cycle-4 0.8s steps(4) infinite;
          }

          :host(.walking) .sprite {
            --cat-row: -128px;
            animation: cat-cycle-8 0.7s steps(8) infinite;
          }

          :host(.running) .sprite {
            --cat-row: -160px;
            animation: cat-cycle-8 0.42s steps(8) infinite;
          }

          :host(.lying-down) .sprite {
            --cat-row: -192px;
            animation: cat-cycle-4 0.7s steps(4) infinite;
          }

          :host(.sleeping) .sprite {
            --cat-row: -192px;
            animation: cat-cycle-4 2.2s steps(4) infinite;
          }

          :host(.alert) .sprite {
            --cat-row: -224px;
            animation: cat-cycle-6 0.9s steps(6) infinite;
          }

          :host(.stretching) .sprite {
            --cat-row: -256px;
            animation: cat-cycle-7 1s steps(7) infinite;
          }

          :host(.happy) .sprite {
            --cat-row: -288px;
            animation: cat-cycle-8 0.8s steps(8) infinite;
          }

          .zzz {
            position: absolute;
            top: 5px;
            left: 57%;
            font: 18px/1 'Courier New', monospace;
            color: #7d88c4;
            text-shadow: 1px 1px #fff8f1;
            animation: zzz-float 2.4s ease-in-out infinite;
            pointer-events: none;
          }

          .heart {
            position: absolute;
            top: 7px;
            left: 50%;
            color: #d76b68;
            font: 700 22px/1 'Courier New', monospace;
            opacity: 0;
            pointer-events: none;
          }

          .heart.popping {
            animation: heart-pop 0.9s ease-out;
          }

          .speech {
            position: absolute;
            top: auto;
            bottom: 48%;
            left: 50%;
            z-index: 3;
            width: max-content;
            max-width: 180px;
            padding: 7px 9px;
            transform: translateX(-50%);
            border: 1.5px solid #a3574d;
            border-radius: 10px;
            background: #fff8f1;
            box-shadow: 3px 3px 0 rgb(163 87 77 / 20%);
            color: #6f3f39;
            font: 13px/1.25 'Courier New', monospace;
            text-align: center;
            overflow-wrap: anywhere;
            opacity: 0;
            transition: opacity 160ms ease;
            pointer-events: none;
          }

          .speech::after {
            position: absolute;
            bottom: -7px;
            left: 50%;
            width: 11px;
            height: 11px;
            transform: translateX(-50%) rotate(45deg);
            border-right: 1.5px solid #a3574d;
            border-bottom: 1.5px solid #a3574d;
            background: #fff8f1;
            content: '';
          }

          .speech.visible {
            opacity: 1;
          }

          .speech.credit {
            pointer-events: auto;
          }

          .speech.credit a {
            color: #a3574d;
            font-weight: 700;
            text-decoration: underline;
            text-decoration-style: dotted;
            text-underline-offset: 2px;
          }

          .speech.credit a:hover,
          .speech.credit a:focus-visible {
            color: #d76b68;
          }

          .speech.align-left {
            left: 4px;
            transform: none;
          }

          .speech.align-left::after {
            left: 24px;
          }

          .speech.align-right {
            right: 4px;
            left: auto;
            transform: none;
          }

          .speech.align-right::after {
            right: 24px;
            left: auto;
            transform: rotate(45deg);
          }

          @keyframes cat-cycle-4 {
            from { background-position: 0 var(--cat-row); }
            to { background-position: -128px var(--cat-row); }
          }

          @keyframes cat-cycle-6 {
            from { background-position: 0 var(--cat-row); }
            to { background-position: -192px var(--cat-row); }
          }

          @keyframes cat-cycle-7 {
            from { background-position: 0 var(--cat-row); }
            to { background-position: -224px var(--cat-row); }
          }

          @keyframes cat-cycle-8 {
            from { background-position: 0 var(--cat-row); }
            to { background-position: -256px var(--cat-row); }
          }

          @keyframes zzz-float {
            0%, 100% { opacity: 0.4; transform: translateY(0); }
            50% { opacity: 1; transform: translateY(-6px); }
          }

          @keyframes heart-pop {
            0% { opacity: 0; transform: translate(-50%, 5px) scale(0.6); }
            25% { opacity: 1; }
            100% { opacity: 0; transform: translate(-50%, -25px) scale(1.2) rotate(8deg); }
          }

          @media (prefers-reduced-motion: reduce) {
            .sprite,
            .zzz,
            .heart {
              animation: none !important;
            }

            .speech {
              transition: none;
            }

          }
        </style>
        <button class="cat-button" type="button" aria-label="Pet the desktop cat. Right-click for credits" title="pet the cat · right-click for credits">
          <span class="sprite-wrap" aria-hidden="true"><span class="sprite"></span></span>
          <span class="zzz" hidden aria-hidden="true">z z z</span>
          <span class="heart" aria-hidden="true">♥</span>
        </button>
        <span class="speech" aria-hidden="true"></span>
      `;

      this.spriteWrap = shadow.querySelector('.sprite-wrap');
      this.zzz = shadow.querySelector('.zzz');
      this.heart = shadow.querySelector('.heart');
      this.speech = shadow.querySelector('.speech');
      const catButton = shadow.querySelector('.cat-button');
      const pauseCat = () => {
        this.pointerHovered = true;
        if (!this.isNightTime() && !this.isInteractionPose()) {
          this.setMode('sit', 500);
        }
        this.applyPose();
      };
      const resumeCat = () => {
        this.pointerHovered = false;
        if (!this.isInteractionPose()) {
          this.modeUntil = performance.now() + 800;
        }
      };

      catButton.addEventListener('click', () => this.petCat());
      catButton.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        this.showCredit();
      });
      catButton.addEventListener('pointerenter', pauseCat);
      catButton.addEventListener('pointerleave', resumeCat);

      const availableWidth = this.getAvailableWidth();
      this.position = Math.random() * Math.max(20, availableWidth - size - 40) + 20;
      this.direction = Math.random() < 0.5 ? -1 : 1;
      this.setMode(this.isNightTime() ? 'lying' : 'sit', this.isNightTime() ? 1100 : 6000);

      window.addEventListener('resize', this.handleResize);
      this.queueNextSpeech(true);

      if (this.motionReduced) {
        this.position = Math.max(8, availableWidth - size - 16);
        this.direction = -1;
        this.mode = this.isNightTime() ? 'sleep' : 'sit';
        this.applyPose();
        return;
      }

      this.animationFrame = requestAnimationFrame(this.tick);
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.animationFrame);
      window.clearTimeout(this.speechMessageTimer);
      window.clearTimeout(this.speechHideTimer);
      window.removeEventListener('resize', this.handleResize);
    }

    set messages(value) {
      this._messages = Array.isArray(value)
        ? value
          .filter((message) => typeof message === 'string' && message.trim())
          .map((message) => message.trim().slice(0, 80))
          .slice(0, 30)
        : [];
      this.lastMessageIndex = -1;

      if (this.isConnected && this.speech) {
        this.speech.classList.remove('visible');
        this.queueNextSpeech(true);
      }
    }

    get messages() {
      return [...this._messages];
    }

    upgradeProperty(name) {
      if (!Object.prototype.hasOwnProperty.call(this, name)) return;

      const value = this[name];
      delete this[name];
      this[name] = value;
    }

    getAvailableWidth() {
      if (this.hasAttribute('contained') && this.parentElement) {
        return this.parentElement.clientWidth;
      }

      return window.innerWidth;
    }

    isNightTime() {
      if (!this.sleepAtNight) return false;

      const root = document.documentElement;
      const declaredTheme = `${root.dataset.theme ?? ''} ${root.className}`.toLowerCase();
      const hour = new Date().getHours();
      return hour < 6 || hour >= 18 || /(^|\s)(dark|night)(\s|$)/.test(declaredTheme);
    }

    setMode(mode, duration, timestamp = performance.now()) {
      this.mode = mode;
      this.modeUntil = timestamp + duration;
    }

    isInteractionPose(timestamp = performance.now()) {
      return ['run', 'look', 'groom', 'lick', 'alert', 'stretch', 'happy'].includes(this.mode)
        && timestamp < this.modeUntil;
    }

    chooseNextBehavior(timestamp) {
      const behaviorRoll = Math.random();

      if (behaviorRoll < 0.3) {
        this.setMode('sit', 5000 + Math.random() * 3000, timestamp);
      } else if (behaviorRoll < 0.6) {
        this.setMode('walk', 5000 + Math.random() * 3000, timestamp);
      } else if (behaviorRoll < 0.72) {
        this.setMode('look', 2000 + Math.random() * 1000, timestamp);
      } else if (behaviorRoll < 0.84) {
        this.setMode('groom', 2000 + Math.random() * 1000, timestamp);
      } else if (behaviorRoll < 0.92) {
        this.setMode('lick', 2000 + Math.random() * 1000, timestamp);
      } else {
        this.setMode('alert', 2000 + Math.random() * 1000, timestamp);
      }
    }

    reactToMessage(message) {
      if (this.isNightTime() || (this.mode === 'run' && performance.now() < this.modeUntil)) return;

      const normalizedMessage = message.toLowerCase();
      if (/(water|drink|snack|food|hungry|treat)/.test(normalizedMessage)) {
        this.setMode('lick', 1700);
      } else if (/(nice|love|heart|mrrp|hello|\bhi\b|♡|<3)/.test(normalizedMessage)) {
        this.setMode('happy', 1800);
      } else if (/(busy|blog|work|write|typing)/.test(normalizedMessage)) {
        this.setMode('sit', 1800);
      } else if (/(look|who|what|huh|\?)/.test(normalizedMessage)) {
        this.setMode('look', 1600);
      } else {
        this.setMode('alert', 1400);
      }
    }

    moveCat(elapsed, timestamp) {
      const movementSpeed = this.mode === 'run' ? this.speed * 2.35 : this.speed;
      const maximum = Math.max(4, this.getAvailableWidth() - this.catSize - 8);
      this.position += movementSpeed * elapsed * this.direction;

      if (this.position <= 4) {
        this.position = 4;
        this.direction = 1;
        if (this.mode !== 'run') this.setMode('alert', 900, timestamp);
      } else if (this.position >= maximum) {
        this.position = maximum;
        this.direction = -1;
        if (this.mode !== 'run') this.setMode('alert', 900, timestamp);
      }
    }

    enterNightMode(timestamp) {
      if (this.mode !== 'lying' && this.mode !== 'sleep') {
        this.setMode('lying', 1100, timestamp);
        if (!this.speech?.classList.contains('credit')) {
          this.speech?.classList.remove('visible');
        }
      } else if (this.mode === 'lying' && timestamp >= this.modeUntil) {
        this.mode = 'sleep';
        this.modeUntil = Number.POSITIVE_INFINITY;
      }
    }

    handleResize() {
      const maximum = Math.max(4, this.getAvailableWidth() - this.catSize - 8);
      this.position = Math.min(maximum, Math.max(4, this.position));
      this.applyPose();
    }

    petCat() {
      const timestamp = performance.now();
      const zooming = this.mode === 'run' && timestamp < this.modeUntil;
      const repeatedQuickly = timestamp - this.lastPetTimestamp < 1500;
      this.consecutivePets = zooming ? 0 : repeatedQuickly ? this.consecutivePets + 1 : 1;
      this.lastPetTimestamp = timestamp;

      this.heart.classList.remove('popping');
      requestAnimationFrame(() => this.heart.classList.add('popping'));
      window.setTimeout(() => this.heart?.classList.remove('popping'), 950);
      this.showRandomMessage(false);

      if (this.consecutivePets >= 4 && !this.isNightTime()) {
        const availableWidth = this.getAvailableWidth();
        this.direction = this.position < availableWidth / 2 ? 1 : -1;
        this.setMode('run', 2200, timestamp);
        this.consecutivePets = 0;
      } else if (!this.isNightTime() && !zooming) {
        this.setMode('happy', 1500, timestamp);
      }

      this.applyPose();
    }

    showCredit() {
      window.clearTimeout(this.speechMessageTimer);
      window.clearTimeout(this.speechHideTimer);

      this.speech.innerHTML = `
        <a href="https://amytrieslife.com/desktop-cat">adopt a desktop cat</a>
      `;
      this.speech.classList.add('credit', 'visible');
      this.speech.setAttribute('aria-hidden', 'false');

      if (!this.isNightTime()) {
        this.setMode('happy', 1800);
        this.applyPose();
      }

      this.speechHideTimer = window.setTimeout(() => {
        this.speech?.classList.remove('credit', 'visible');
        this.speech?.setAttribute('aria-hidden', 'true');
        this.queueNextSpeech();
      }, 6000);
    }

    queueNextSpeech(firstMessage = false) {
      window.clearTimeout(this.speechMessageTimer);
      window.clearTimeout(this.speechHideTimer);

      if (!this._messages.length || !this.isConnected) return;

      const minimumDelay = firstMessage ? 5000 : 20000;
      const randomDelay = firstMessage ? 4000 : 12000;
      this.speechMessageTimer = window.setTimeout(() => {
        if (this.isNightTime()) {
          this.queueNextSpeech();
          return;
        }

        this.showRandomMessage();
      }, minimumDelay + Math.random() * randomDelay);
    }

    showRandomMessage(reactToMessage = true) {
      if (!this._messages.length || !this.speech) return;

      window.clearTimeout(this.speechMessageTimer);
      window.clearTimeout(this.speechHideTimer);

      let messageIndex = Math.floor(Math.random() * this._messages.length);
      if (this._messages.length > 1 && messageIndex === this.lastMessageIndex) {
        messageIndex = (messageIndex + 1 + Math.floor(Math.random() * (this._messages.length - 1)))
          % this._messages.length;
      }

      this.lastMessageIndex = messageIndex;
      const message = this._messages[messageIndex];
      this.speech.classList.remove('credit');
      this.speech.setAttribute('aria-hidden', 'true');
      this.speech.textContent = message;
      this.speech.classList.add('visible');

      if (reactToMessage) {
        this.reactToMessage(message);
      }

      this.speechHideTimer = window.setTimeout(() => {
        this.speech?.classList.remove('visible');
        this.queueNextSpeech();
      }, 3200);
    }

    applyPose() {
      this.style.transform = `translate3d(${this.position}px, 0, 0)`;
      this.spriteWrap.style.setProperty('--cat-direction', this.direction);

      if (this.renderedMode !== this.mode) {
        this.classList.remove(...poseClassNames);
        const poseClassName = poseClassByMode[this.mode];
        if (poseClassName) this.classList.add(poseClassName);
        this.renderedMode = this.mode;
      }

      this.zzz.hidden = this.mode !== 'sleep';

      const availableWidth = this.getAvailableWidth();
      const catCenter = this.position + this.catSize / 2;
      const alignSpeechLeft = catCenter < 100;
      const alignSpeechRight = !alignSpeechLeft && catCenter > availableWidth - 100;
      this.speech.classList.toggle('align-left', alignSpeechLeft);
      this.speech.classList.toggle('align-right', alignSpeechRight);

      if ((this.mode === 'sleep' || this.mode === 'lying') && !this.speech.classList.contains('credit')) {
        this.speech.classList.remove('visible');
      }
    }

    tick(timestamp) {
      const elapsed = this.lastTimestamp ? Math.min(0.05, (timestamp - this.lastTimestamp) / 1000) : 0;
      this.lastTimestamp = timestamp;

      if (this.isNightTime()) {
        this.enterNightMode(timestamp);
      } else {
        if (this.mode === 'sleep' || this.mode === 'lying') {
          this.setMode('stretch', 1250, timestamp);
        }

        if (this.pointerHovered && !this.isInteractionPose(timestamp)) {
          if (this.mode !== 'sit') this.setMode('sit', 500, timestamp);
        } else if (timestamp >= this.modeUntil) {
          this.chooseNextBehavior(timestamp);
        }

        if (this.mode === 'walk' || this.mode === 'run') {
          this.moveCat(elapsed, timestamp);
        }
      }

      this.applyPose();
      this.animationFrame = requestAnimationFrame(this.tick);
    }
  }

  customElements.define(elementName, AmyDesktopCat);
})();