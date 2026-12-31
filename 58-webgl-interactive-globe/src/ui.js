
const $ = (selector) => document.querySelector(selector);
const create = (tag, props = {}, ...children) => {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
};
const number = new Intl.NumberFormat('en-US');

export class UI {
  constructor(app) {
    this.app = app;
    this.fields = [this.search($('#from')), this.search($('#to'))];
    $('#trip').addEventListener('submit', (event) => {
      event.preventDefault();
      const [from, to] = this.fields.map((field) => field.value());
      if (!from || !to || from === to) {
        this.say('Choose two different cities from the list.');
        return;
      }
      app.addTrip(from, to);
      this.fields[0].set(to);                              // the next trip starts here
      this.fields[1].set(null);
    });
    for (const input of document.querySelectorAll('[data-layer]')) {
      input.addEventListener('change', () => app.setLayer(input.dataset.layer, input.checked));
    }
    $('#hours').addEventListener('input', (event) => app.setHours(Number(event.target.value)));
    for (const button of document.querySelectorAll('[data-act]')) {
      button.addEventListener('click', () => app[button.dataset.act]());
    }
  }

  // A text field that suggests cities while you type
  search(input) {
    const { app } = this;
    const list = create('ul', {
      className: 'suggestions', id: `${input.id}-list`, role: 'listbox', hidden: true
    });
    input.after(list);
    input.role = 'combobox';
    input.ariaAutoComplete = 'list';
    input.setAttribute('aria-controls', list.id);
    let found = [];
    let active = 0;
    let city = null;
    const show = () => {
      list.hidden = !found.length;
      input.ariaExpanded = !list.hidden;
      list.replaceChildren(...found.map((item, i) => {
        const row = create('li', {
          id: `${list.id}-${i}`, role: 'option', ariaSelected: i === active
        }, item.name, create('small', { textContent: item.country }));
        row.addEventListener('pointerdown', (event) => {
          event.preventDefault();
          choose(item);
        });
        return row;
      }));
      const marked = found.length ? `${list.id}-${active}` : '';
      input.setAttribute('aria-activedescendant', marked);
    };
    const set = (next) => {
      city = next;
      input.value = next ? next.name : '';
      found = [];
      show();
    };
    const choose = (next) => {
      set(next);
      app.visit(next);
    };
    input.addEventListener('input', () => {
      city = null;
      active = 0;
      found = app.cities.find(input.value);
      show();
    });
    input.addEventListener('keydown', (event) => {
      if (!found.length) return;
      if (event.key === 'ArrowDown') active = (active + 1) % found.length;
      else if (event.key === 'ArrowUp') active = (active + found.length - 1) % found.length;
      else if (event.key === 'Enter') choose(found[active]);
      else if (event.key === 'Escape') found = [];
      else return;
      event.preventDefault();
      show();
    });
    input.addEventListener('blur', () => {
      if (!city && found.length) set(found[0]);
      found = [];
      show();
    });
    return { set, value: () => city ?? app.cities.find(input.value)[0] };
  }

  // A click on the globe fills the first empty field
  pick(city) {
    const empty = this.fields.find((field) => !field.value()) ?? this.fields[1];
    empty.set(city);
  }

  showTrips(trips) {
    $('#trips').replaceChildren(...trips.map((trip) => {
      const hours = Math.floor(trip.hours);
      const minutes = Math.round((trip.hours - hours) * 60);
      const go = create('button', { className: 'go' },
        create('b', { textContent: `${trip.from.name} to ${trip.to.name}` }),
        create('small', {
          textContent: `${number.format(trip.kilometers)} km, ${hours} h ${minutes} min`
        }));
      go.style.setProperty('--tint', `rgb(${trip.tint.map((value) => value * 255)})`);
      go.addEventListener('click', () => this.app.watch(trip));
      const remove = create('button', { className: 'remove', textContent: '×' });
      remove.ariaLabel = `Remove ${trip.from.name} to ${trip.to.name}`;
      remove.addEventListener('click', () => this.app.removeTrip(trip));
      return create('li', {}, go, remove);
    }));
    const sum = trips.reduce((total, trip) => total + trip.kilometers, 0);
    $('#sum').textContent = trips.length
      ? `${number.format(sum)} km in total, ${(sum / 40075).toFixed(1)} times around the Earth`
      : 'No trips yet. Choose two cities, or click them on the globe.';
    $('[data-act=tour]').disabled = !trips.length;
  }

  showTour(running) {
    $('[data-act=tour]').textContent = running ? 'Stop' : 'Fly all trips';
  }

  showTime(date, hours) {
    $('#hours').value = hours;
    $('#clock').textContent = new Intl.DateTimeFormat('en-US', {
      month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC'
    }).format(date) + ' UTC';
  }

  showCity(city, light) {
    $('#info').hidden = !city;
    if (!city) return;
    $('#info b').textContent = `${city.name}, ${city.country}`;
    $('#info span').textContent = `${number.format(city.people)} people. ${light}`;
  }

  progress(value) {
    $('#loading progress').value = value;
    if (value === 1) document.body.classList.add('ready');
  }

  say(text) {
    $('#message').textContent = text;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { $('#message').textContent = ''; }, 3000);
  }
}

