function buildPeopleVariation(block) {
  const rows = [...block.children];

  const data = {
    title: '',
    description: '',
    photos: [],
    actions: [],
  };

  rows.forEach((row, index) => {
    const cols = [...row.children];

    if (!cols.length) return;

    const firstPicture = row.querySelector('picture');
    const firstLink = row.querySelector('a');

    // First row = title
    if (index === 0) {
      data.title = row.textContent.trim();
      return;
    }

    // Second row = description
    if (index === 1) {
      data.description = row.textContent.trim();
      return;
    }

    // Pictures
    if (firstPicture) {
      data.photos.push(firstPicture.cloneNode(true));
      return;
    }

    // Actions
    if (firstLink) {
      data.actions.push({
        href: firstLink.href,
        label: firstLink.textContent.trim(),
      });
    }
  });

  block.innerHTML = '';

  block.classList.add('people');

  const section = document.createElement('section');
  section.className = 'timeline-people';

  /* collage */

  const collage = document.createElement('div');
  collage.className = 'timeline-people__collage';
  collage.setAttribute('aria-hidden', 'true');

  data.photos.forEach((picture) => {
    const photo = document.createElement('div');

    photo.className = 'timeline-people__photo';

    photo.append(picture);

    collage.append(photo);
  });

  /* content */

  const content = document.createElement('div');
  content.className = 'timeline-people__content';

  if (data.title) {
    const heading = document.createElement('h2');

    heading.className = 'timeline-people__heading';
    heading.textContent = data.title;

    content.append(heading);
  }

  if (data.description) {
    const description = document.createElement('p');

    description.className = 'timeline-people__description';
    description.textContent = data.description;

    content.append(description);
  }

  if (data.actions.length) {
    const actions = document.createElement('div');

    actions.className = 'timeline-people__actions';

    data.actions.forEach((item) => {
      const action = document.createElement('a');

      action.className = 'timeline-people__action';
      action.href = item.href;
      action.textContent = item.label;

      if (
        item.href.startsWith('http')
        || item.href.startsWith('https')
      ) {
        action.target = '_blank';
        action.rel = 'noopener noreferrer';
      }

      actions.append(action);
    });

    content.append(actions);
  }

  section.append(collage);
  section.append(content);

  block.append(section);
}

export default function decorate(block) {
  const variation = block.classList.contains('people');

  if (variation) {
    buildPeopleVariation(block);
  }

  /*
   * Existing timeline variations continue below
   * DO NOT REMOVE EXISTING CODE
   */

  // existing timeline logic...
}
