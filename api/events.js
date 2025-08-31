import { fetchData, createLoader } from '../app.js';

export function initEventsTab() {
  const tabContent = document.getElementById('events');
  
  tabContent.innerHTML = `
    <div class="controls">
      <button id="loadEvents">Обновить список</button>
      <form id="eventForm">
        <h3>Создать мероприятие</h3>
        <input type="text" id="title" placeholder="Название" required>
        <textarea id="description" placeholder="Описание"></textarea>
        <input type="datetime-local" id="date" required>
        <input type="text" id="location" placeholder="Место проведения">
        <input type="number" id="maxParticipants" placeholder="Макс. участников">
        <select id="organizerId">
          <option value="">Выберите организатора</option>
        </select>
        <button type="submit">Сохранить</button>
      </form>
    </div>
    <div id="eventsList" class="data-grid"></div>
  `;

  const loadBtn = document.getElementById('loadEvents');
  const form = document.getElementById('eventForm');
  const list = document.getElementById('eventsList');
  const organizerSelect = document.getElementById('organizerId');

  // Загрузка организаторов для селекта
  async function loadOrganizers() {
    try {
      const organizers = await fetchData('http://localhost:3000/api/organizers');
      organizerSelect.innerHTML = `
        <option value="">Выберите организатора</option>
        ${organizers.map(o => `<option value="${o.id}">${o.name}</option>`).join('')}
      `;
    } catch (error) {
      console.error('Ошибка загрузки организаторов:', error);
    }
  }

  async function loadEvents() {
    try {
      list.innerHTML = '';
      list.appendChild(createLoader());
      
      const events = await fetchData('http://localhost:3000/api/events');
      renderEvents(events);
    } catch (error) {
      alert('Ошибка загрузки мероприятий: ' + error.message);
    }
  }

  function renderEvents(events) {
    list.innerHTML = events.map(event => `
      <div class="card" data-id="${event.id}">
        <h3>${event.title}</h3>
        <p>📅 ${new Date(event.date).toLocaleString()}</p>
        ${event.location ? `<p>📍 ${event.location}</p>` : ''}
        ${event.max_participants ? `<p>👥 ${event.max_participants} макс.</p>` : ''}
        ${event.organizer_name ? `<p>🖇️ ${event.organizer_name}</p>` : ''}
        <div class="actions">
          <button class="edit-btn">✏️</button>
          <button class="delete-btn">🗑️</button>
        </div>
      </div>
    `).join('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const newEvent = {
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        date: document.getElementById('date').value,
        location: document.getElementById('location').value || null,
        max_participants: document.getElementById('maxParticipants').value || null,
        organizer_id: document.getElementById('organizerId').value || null
      };

      await fetchData('http://localhost:3000/api/events', {
        method: 'POST',
        body: JSON.stringify(newEvent)
      });

      form.reset();
      loadEvents();
    } catch (error) {
      alert('Ошибка сохранения мероприятия: ' + error.message);
    }
  }

  loadOrganizers();
  loadBtn.addEventListener('click', loadEvents);
  form.addEventListener('submit', handleSubmit);
}