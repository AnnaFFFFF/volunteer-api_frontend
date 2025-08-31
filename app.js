document.addEventListener('DOMContentLoaded', function() {
    // Tab functionality
    const API_BASE = 'http://localhost:3000/api';
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Remove active class from all buttons and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            btn.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
        });
    });
    
    // Modal functionality
    const modal = document.getElementById('form-modal');
    const closeBtn = document.querySelector('.close-btn');
    const modalTitle = document.getElementById('modal-title');
    const modalForm = document.getElementById('modal-form');
    
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
          modal.style.display = 'none';
      });
    }
  
  window.addEventListener('click', (e) => {
      if (e.target === modal) {
          modal.style.display = 'none';
      }
    });
    
    const addEventBtn = document.getElementById('add-event-btn');
    const addOrganizerBtn = document.getElementById('add-organizer-btn');
    const addVolunteerBtn = document.getElementById('add-volunteer-btn');
    const addParticipationBtn = document.getElementById('add-participation-btn');
    if (addEventBtn) addEventBtn.addEventListener('click', () => showEventForm());
    if (addOrganizerBtn) addOrganizerBtn.addEventListener('click', () => showOrganizerForm());
    if (addVolunteerBtn) addVolunteerBtn.addEventListener('click', () => showVolunteerForm());
    if (addParticipationBtn) addParticipationBtn.addEventListener('click', () => showParticipationForm());
  
    // Add button event listeners
    
    
    // Load initial data
    loadEvents();
    loadOrganizers();
    loadVolunteers();
    loadParticipation();
    
    // API base URL
  
    
    // ========== Events ==========
    async function loadEvents() {
      try {
          const response = await fetch(`${API_BASE}/events`);
          const events = await response.json();
          renderEvents(events);
      } catch (error) {
          console.error('Error loading events:', error);
          alert('Failed to load events');
      }
  }
    
    function renderEvents(events) {
        const eventsList = document.getElementById('events-list');
        eventsList.innerHTML = '';
        
        events.forEach(event => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${event.id}</td>
                <td>${event.title}</td>
                <td>${event.description || '-'}</td>
                <td>${new Date(event.date).toLocaleString()}</td>
                <td>${event.location || '-'}</td>
                <td>${event.max_participants || '-'}</td>
                <td>${event.organizer_id || '-'}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="editEvent(${event.id})">Изменить</button>
                    <button class="action-btn delete-btn" onclick="deleteEvent(${event.id})">Удалить</button>
                </td>
            `;
            eventsList.appendChild(row);
        });
    }
    
    function showEventForm(event = null) {
        modalTitle.textContent = event ? 'Изменить мероприятие' : 'Добавить новое мероприятие';
        modalForm.innerHTML = `
            <div class="form-group">
                <label for="event-title">Название:</label>
                <input type="text" id="event-title" value="${event ? event.title : ''}" required>
            </div>
            <div class="form-group">
                <label for="event-description">Описание:</label>
                <textarea id="event-description">${event ? event.description || '' : ''}</textarea>
            </div>
            <div class="form-group">
                <label for="event-date">Дата проведения:</label>
                <input type="datetime-local" id="event-date" value="${event ? formatDateTimeForInput(event.date) : ''}" required>
            </div>
            <div class="form-group">
                <label for="event-location">Место проведения:</label>
                <input type="text" id="event-location" value="${event ? event.location || '' : ''}">
            </div>
            <div class="form-group">
                <label for="event-max-participants">Максимальное число участников:</label>
                <input type="number" id="event-max-participants" value="${event ? event.max_participants || '' : ''}">
            </div>
            <div class="form-group">
                <label for="event-organizer-id">ID организатора:</label>
                <input type="number" id="event-organizer-id" value="${event ? event.organizer_id || '' : ''}">
            </div>
            <button type="submit" class="submit-btn">${event ? 'Изменить' : 'Добавить'} Мероприятие</button>
        `;
        
        modalForm.onsubmit = async (e) => {
            e.preventDefault();
            const eventData = {
                title: document.getElementById('event-title').value,
                description: document.getElementById('event-description').value,
                date: document.getElementById('event-date').value,
                location: document.getElementById('event-location').value || null,
                max_participants: document.getElementById('event-max-participants').value || null,
                organizer_id: document.getElementById('event-organizer-id').value || null
            };
            
            try {
                if (event) {
                    await fetch(`${API_BASE}/events/${event.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(eventData)
                    });
                } else {
                    await fetch(`${API_BASE}/events`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(eventData)
                    });
                }
                modal.style.display = 'none';
                loadEvents();
            } catch (error) {
                console.error('Error saving event:', error);
                alert('Failed to save event');
            }
        };
        
        modal.style.display = 'block';
    }
    
    window.editEvent = async function(id) {
      try {
          const response = await fetch(`${API_BASE}/events/${id}`);
          const event = await response.json();
          showEventForm(event);
      } catch (error) {
          console.error('Error fetching event:', error);
          alert('Failed to fetch event');
      }
    };
  
    window.deleteEvent = async function(id) {
        if (confirm('Вы уверены, что хотите удалить мероприятие?')) {
            try {
                await fetch(`${API_BASE}/events/${id}`, { method: 'DELETE' });
                loadEvents();
            } catch (error) {
                console.error('Error deleting event:', error);
                alert('Failed to delete event');
            }
        }
    };
    
    // ========== Organizers ==========
    async function loadOrganizers() {
        try {
            const response = await fetch(`${API_BASE}/organizers`);
            const organizers = await response.json();
            renderOrganizers(organizers);
        } catch (error) {
            console.error('Error loading organizers:', error);
            alert('Failed to load organizers');
        }
    }
    
    function renderOrganizers(organizers) {
        const organizersList = document.getElementById('organizers-list');
        organizersList.innerHTML = '';
        
        organizers.forEach(organizer => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${organizer.id}</td>
                <td>${organizer.name}</td>
                <td>${organizer.contact_email}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="editOrganizer(${organizer.id})">Изменить</button>
                    <button class="action-btn delete-btn" onclick="deleteOrganizer(${organizer.id})">Удалить</button>
                </td>
            `;
            organizersList.appendChild(row);
        });
    }
    
    function showOrganizerForm(organizer = null) {
        modalTitle.textContent = organizer ? 'Изменить организатора' : 'Добавить нового организатора';
        modalForm.innerHTML = `
            <div class="form-group">
                <label for="organizer-name">Имя:</label>
                <input type="text" id="organizer-name" value="${organizer ? organizer.name : ''}" required>
            </div>
            <div class="form-group">
                <label for="organizer-email">Email:</label>
                <input type="email" id="organizer-email" value="${organizer ? organizer.contact_email : ''}" required>
            </div>
            <button type="submit" class="submit-btn">${organizer ? 'Изменить' : 'Добавить'} Организатора</button>
        `;
        
        modalForm.onsubmit = async (e) => {
            e.preventDefault();
            const organizerData = {
                name: document.getElementById('organizer-name').value,
                contact_email: document.getElementById('organizer-email').value
            };
            
            try {
                if (organizer) {
                    await fetch(`${API_BASE}/organizers/${organizer.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(organizerData)
                    });
                } else {
                    await fetch(`${API_BASE}/organizers`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(organizerData)
                    });
                }
                modal.style.display = 'none';
                loadOrganizers();
            } catch (error) {
                console.error('Error saving organizer:', error);
                alert('Failed to save organizer');
            }
        };
        
        modal.style.display = 'block';
    }
    
    window.editOrganizer = async function(id) {
        try {
            const response = await fetch(`${API_BASE}/organizers/${id}`);
            const organizer = await response.json();
            showOrganizerForm(organizer);
        } catch (error) {
            console.error('Error fetching organizer:', error);
            alert('Failed to fetch organizer');
        }
    };
    
    window.deleteOrganizer = async function(id) {
        if (confirm('Вы уверены, что хотите удалить мероприятие?')) {
            try {
                await fetch(`${API_BASE}/organizers/${id}`, { method: 'DELETE' });
                loadOrganizers();
            } catch (error) {
                console.error('Error deleting organizer:', error);
                alert('Failed to delete organizer');
            }
        }
    };
    
    // ========== Volunteers ==========
    async function loadVolunteers() {
        try {
            const response = await fetch(`${API_BASE}/volunteers`);
            const volunteers = await response.json();
            renderVolunteers(volunteers);
        } catch (error) {
            console.error('Error loading volunteers:', error);
            alert('Failed to load volunteers');
        }
    }
    
    function renderVolunteers(volunteers) {
        const volunteersList = document.getElementById('volunteers-list');
        volunteersList.innerHTML = '';
        
        volunteers.forEach(volunteer => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${volunteer.id}</td>
                <td>${volunteer.name}</td>
                <td>${volunteer.email}</td>
                <td>${volunteer.phone || '-'}</td>
                <td>${new Date(volunteer.registration_date).toLocaleString()}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="editVolunteer(${volunteer.id})">Изменить</button>
                    <button class="action-btn delete-btn" onclick="deleteVolunteer(${volunteer.id})">Удалить</button>
                </td>
            `;
            volunteersList.appendChild(row);
        });
    }
    
    function showVolunteerForm(volunteer = null) {
        modalTitle.textContent = volunteer ? 'Изменить волонтера' : 'Добавить нового волонтера';
        modalForm.innerHTML = `
            <div class="form-group">
                <label for="volunteer-name">Имя:</label>
                <input type="text" id="volunteer-name" value="${volunteer ? volunteer.name : ''}" required>
            </div>
            <div class="form-group">
                <label for="volunteer-email">Email:</label>
                <input type="email" id="volunteer-email" value="${volunteer ? volunteer.email : ''}" required>
            </div>
            <div class="form-group">
                <label for="volunteer-phone">Телефон:</label>
                <input type="text" id="volunteer-phone" value="${volunteer ? volunteer.phone || '' : ''}">
            </div>
            <button type="submit" class="submit-btn">${volunteer ? 'Изменить' : 'Добавить'} Волонтера</button>
        `;
        
        modalForm.onsubmit = async (e) => {
            e.preventDefault();
            const volunteerData = {
                name: document.getElementById('volunteer-name').value,
                email: document.getElementById('volunteer-email').value,
                phone: document.getElementById('volunteer-phone').value || null
            };
            
            try {
                if (volunteer) {
                    await fetch(`${API_BASE}/volunteers/${volunteer.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(volunteerData)
                    });
                } else {
                    await fetch(`${API_BASE}/volunteers`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(volunteerData)
                    });
                }
                modal.style.display = 'none';
                loadVolunteers();
            } catch (error) {
                console.error('Error saving volunteer:', error);
                alert('Failed to save volunteer');
            }
        };
        
        modal.style.display = 'block';
    }
    
    window.editVolunteer = async function(id) {
        try {
            const response = await fetch(`${API_BASE}/volunteers/${id}`);
            const volunteer = await response.json();
            showVolunteerForm(volunteer);
        } catch (error) {
            console.error('Error fetching volunteer:', error);
            alert('Failed to fetch volunteer');
        }
    };
    
    window.deleteVolunteer = async function(id) {
        if (confirm('Вы уверены, что хотите удалить волонтера?')) {
            try {
                await fetch(`${API_BASE}/volunteers/${id}`, { method: 'DELETE' });
                loadVolunteers();
            } catch (error) {
                console.error('Error deleting volunteer:', error);
                alert('Failed to delete volunteer');
            }
        }
    };
    
    // ========== Participation ==========
    async function loadParticipation() {
        try {
            const response = await fetch(`${API_BASE}/participation`);
            const participation = await response.json();
            renderParticipation(participation);
        } catch (error) {
            console.error('Error loading participation:', error);
            alert('Failed to load participation');
        }
    }
    
    function renderParticipation(participation) {
        const participationList = document.getElementById('participation-list');
        participationList.innerHTML = '';
        
        participation.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.volunteer_id}</td>
                <td>${item.event_id}</td>
                <td>${item.status || 'Зарегистрирован'}</td>
                <td>${item.attended ? 'Да' : 'Нет'}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="editParticipation(${item.volunteer_id}, ${item.event_id})">Изменить</button>
                    <button class="action-btn delete-btn" onclick="deleteParticipation(${item.volunteer_id}, ${item.event_id})">Удалить</button>
                </td>
            `;
            participationList.appendChild(row);
        });
    }
    
    function showParticipationForm(participation = null) {
        modalTitle.textContent = participation ? 'Изменить участника' : 'Добавить нового участника';
        modalForm.innerHTML = `
            <div class="form-group">
                <label for="participation-volunteer-id">ID волонтера:</label>
                <input type="number" id="participation-volunteer-id" value="${participation ? participation.volunteer_id : ''}" required>
            </div>
            <div class="form-group">
                <label for="participation-event-id">ID мероприятия:</label>
                <input type="number" id="participation-event-id" value="${participation ? participation.event_id : ''}" required>
            </div>
            <div class="form-group">
                <label for="participation-status">Статус:</label>
                <select id="participation-status">
                    <option value="Зарегистрирован" ${participation && participation.status === 'Зарегистрирован' ? 'selected' : ''}>Зарегистрирован</option>
                    <option value="Подтвержден" ${participation && participation.status === 'Подтвержден' ? 'selected' : ''}>Подтвержден</option>
                    <option value="Отменен" ${participation && participation.status === 'Отменен' ? 'selected' : ''}>Отменен</option>
                </select>
            </div>
            <div class="form-group">
                <label for="participation-attended">Присутствие:</label>
                <input type="checkbox" id="participation-attended" ${participation && participation.attended ? 'checked' : ''}>
            </div>
            <button type="submit" class="submit-btn">${participation ? 'Обновить' : 'Изменить'} Участника</button>
        `;
        
        modalForm.onsubmit = async (e) => {
            e.preventDefault();
            const participationData = {
                volunteer_id: document.getElementById('participation-volunteer-id').value,
                event_id: document.getElementById('participation-event-id').value,
                status: document.getElementById('participation-status').value,
                attended: document.getElementById('participation-attended').checked
            };
            
            try {
                if (participation) {
                    await fetch(`${API_BASE}/participation/${participation.volunteer_id}/${participation.event_id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(participationData)
                    });
                } else {
                    await fetch(`${API_BASE}/participation`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(participationData)
                    });
                }
                modal.style.display = 'none';
                loadParticipation();
            } catch (error) {
                console.error('Error saving participation:', error);
                alert('Failed to save participation');
            }
        };
        
        modal.style.display = 'block';
    }
    
    window.editParticipation = async function(volunteerId, eventId) {
        try {
            const response = await fetch(`${API_BASE}/participation/${volunteerId}/${eventId}`);
            const participation = await response.json();
            showParticipationForm(participation);
        } catch (error) {
            console.error('Error fetching participation:', error);
            alert('Failed to fetch participation');
        }
    };
    
    window.deleteParticipation = async function(volunteerId, eventId) {
        if (confirm('Вы уверены, что хотите удалить участника?')) {
            try {
                await fetch(`${API_BASE}/participation/${volunteerId}/${eventId}`, { method: 'DELETE' });
                loadParticipation();
            } catch (error) {
                console.error('Error deleting participation:', error);
                alert('Failed to delete participation');
            }
        }
    };
    
    // Helper function to format date for datetime-local input
    function formatDateTimeForInput(dateString) {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }
    const DEEPINFRA_API_KEY = "BXLBsZkO2GdXKmE0fUJfPjhRFZ6eSPI0";
  
          function toggleChat() {
              const chat = document.querySelector('.chat-container');
              chat.classList.toggle('collapsed');
          }
  
          async function sendMessage() {
              const userInput = document.getElementById('userInput').value;
              if (!userInput) return;
  
              // Добавление сообщения пользователя
              const chatbox = document.getElementById('chatbox');
              chatbox.innerHTML += `<p class="user-message">Вы: ${userInput}</p>`;
              document.getElementById('userInput').value = '';
              chatbox.scrollTop = chatbox.scrollHeight;
  
              try {
                  const response = await fetch('https://api.deepinfra.com/v1/openai/chat/completions', {
                      method: 'POST',
                      headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${DEEPINFRA_API_KEY}`
                      },
                      body: JSON.stringify({
                          model: "meta-llama/Llama-4-Maverick-17B-128E-Instruct-FP8",
                          messages: [
                              {
                                  role: "system",
                                  content: "Ты консультант сайта с мероприятиями для волонтеров. К тебе обращаются с вопросами по поводу организации волонтерской деятельности в разных городах, в основном в Москве. Отвечай на вопросы вежливо и правдиво. На этом сайте есть возможность записаться волонтеру на разные мероприятия, и это бесплатно. Если будут спрашивать про предстоящие мероприятия, направляй на страницу с мероприятиями, там можно с ними ознакомиться."
                              },
                              {
                                  role: "user",
                                  content: userInput
                              }
                          ],
                          temperature: 0.7
                      })
                  });
  
                  if (!response.ok) {
                      throw new Error(`Ошибка ${response.status}: ${await response.text()}`);
                  }
  
                  const data = await response.json();
                  const botReply = data.choices[0].message.content;
                  chatbox.innerHTML += `<p class="bot-message">Консультант: ${botReply}</p>`;
                  chatbox.scrollTop = chatbox.scrollHeight;
              } catch (error) {
                  console.error('Ошибка:', error);
                  chatbox.innerHTML += `<p class="bot-message">Консультант: Извините, произошла ошибка. Попробуйте позже.</p>`;
                  chatbox.scrollTop = chatbox.scrollHeight;
              }
          }
  
          // Отправка по Enter
          document.getElementById('userInput').addEventListener('keypress', function (e) {
              if (e.key === 'Enter') {
                  sendMessage();
              }
          });
  
          // Функция для быстрых вопросов
          function sendQuickQuestion(question) {
              document.getElementById('userInput').value = question;
              sendMessage();
          }
  });