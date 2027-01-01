import { useState } from "react";
import { ArrowLeft, CalendarDays, Images, MapPin } from "lucide-react";
import { events } from "./data";
import "./Events.css";

function EventDetails({ event, onBack }) {
  return (
    <section className="event-details" aria-labelledby="event-details-title">
      <button className="event-back" onClick={onBack}><ArrowLeft size={15} /> All events</button>
      <div className="event-details-heading">
        <div>
          <span className="event-detail-kicker">EVENT STORY</span>
          <h2 id="event-details-title">{event.title}</h2>
        </div>
        <span className="event-detail-count"><Images size={15} /> {event.photos.length} {event.photos.length === 1 ? "photo" : "photos"}</span>
      </div>
      <div className="event-detail-meta">
        {event.date && <span><CalendarDays size={15} />{event.date}</span>}
        {event.location && <span><MapPin size={15} />{event.location}</span>}
      </div>
      <p className="event-detail-description">{event.description}</p>
      <div className="event-detail-gallery" aria-label={`${event.title} photo gallery`}>
        {event.photos.map((photo, index) => (
          <figure key={photo.src || photo}>
            <img src={photo.src || photo} alt={photo.alt || `${event.title}, photo ${index + 1}`} loading="lazy" decoding="async" />
          </figure>
        ))}
      </div>
    </section>
  );
}

export default function Events() {
  const [selectedEvent, setSelectedEvent] = useState(null);

  return (
    <main className="events-page">
      <section className="events-hero">
        <div className="events-hero-inner">
          <span className="events-eyebrow"><CalendarDays size={15} /> Society memories</span>
          <h1>Events &amp; <em>moments.</em></h1>
          <p>Highlights from the programmes, gatherings and milestones shared by our society.</p>
        </div>
      </section>
      <section className="events-content" aria-label="Past society events">
        {selectedEvent ? (
          <EventDetails event={selectedEvent} onBack={() => setSelectedEvent(null)} />
        ) : (
          <>
            <div className="events-section-heading">
              <div><span className="events-section-kicker">OUR COMMUNITY, TOGETHER</span><h2>Past events</h2></div>
              <p>Select an event to see its details and photos.</p>
            </div>
            {events.length ? (
              <div className="event-tile-grid">
                {events.map((event) => {
                  const cover = event.photos[0];
                  return (
                    <button className="event-tile" key={event.id} onClick={() => setSelectedEvent(event)}>
                      <span className="event-tile-photo">
                        {cover && <img src={cover.src || cover} alt="" loading="lazy" />}
                        <span className="event-tile-open"><Images size={15} /> View event</span>
                      </span>
                      <span className="event-tile-title">{event.title}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="events-empty"><span><Images size={23} /></span><p>Event stories will appear here.</p></div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
