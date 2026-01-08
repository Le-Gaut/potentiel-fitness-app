import React, { useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  Users,
  MapPin,
  Phone,
  Mail,
  ChevronRight,
  User,
  CreditCard,
  AlertCircle,
  CheckCircle,
  X,
} from "lucide-react";

const PotentielFitnessApp = () => {
  const [currentView, setCurrentView] = useState("home");
  const [previousView, setPreviousView] = useState("home");

  const [selectedCourseId, setSelectedCourseId] = useState(null);

  const [bookingData, setBookingData] = useState({
    name: "",
    email: "",
    phone: "",
    payNow: false,
  });

  const [errors, setErrors] = useState({ name: "", email: "", phone: "" });
  const [bookings, setBookings] = useState([]);

  const initialCourses = useMemo(
    () => [
      { id: 1, name: "Cross Training", day: "Lundi", time: "17:30", duration: 60, coach: "Stéphane", capacity: 30, booked: 18, room: "Principale" },
      { id: 2, name: "Cross Training", day: "Lundi", time: "18:30", duration: 60, coach: "Stéphane", capacity: 30, booked: 22, room: "Principale" },
      { id: 3, name: "Yoga", day: "Lundi", time: "18:30", duration: 60, coach: "Jonathan", capacity: 30, booked: 15, room: "Salle de danse" },

      { id: 4, name: "Renfo et abdos", day: "Mardi", time: "17:30", duration: 60, coach: "Mafal", capacity: 30, booked: 20, room: "Principale" },
      { id: 5, name: "Body Move", day: "Mardi", time: "18:30", duration: 60, coach: "Gladys", capacity: 30, booked: 16, room: "Principale" },
      { id: 6, name: "Pilates", day: "Mardi", time: "19:40", duration: 60, coach: "Gladys", capacity: 30, booked: 12, room: "Principale" },

      { id: 7, name: "Body Move", day: "Mercredi", time: "19:25", duration: 60, coach: "Gladys", capacity: 30, booked: 14, room: "Principale" },
      { id: 8, name: "Pilates", day: "Mercredi", time: "20:30", duration: 60, coach: "Gladys", capacity: 30, booked: 10, room: "Principale" },

      { id: 9, name: "Sport Sénior", day: "Jeudi", time: "10:30", duration: 60, coach: "René", capacity: 30, booked: 8, room: "Principale" },
      { id: 10, name: "Cross Training", day: "Jeudi", time: "17:30", duration: 60, coach: "Stéphane", capacity: 30, booked: 19, room: "Principale" },
      { id: 11, name: "Cycling", day: "Jeudi", time: "18:30", duration: 60, coach: "John", capacity: 30, booked: 25, room: "Principale" },

      { id: 12, name: "Musculation", day: "Vendredi", time: "17:30", duration: 60, coach: "Nacim", capacity: 30, booked: 17, room: "Principale" },
      { id: 13, name: "Renfo et abdos", day: "Vendredi", time: "18:30", duration: 60, coach: "Mafal", capacity: 30, booked: 21, room: "Principale" },

      { id: 14, name: "Renfo et mobilité", day: "Samedi", time: "09:00", duration: 60, coach: "Mafal", capacity: 30, booked: 11, room: "Principale" },
      { id: 15, name: "Body Move", day: "Samedi", time: "10:10", duration: 60, coach: "Gladys", capacity: 30, booked: 13, room: "Principale" },
      { id: 16, name: "Gym Ball", day: "Samedi", time: "11:15", duration: 60, coach: "Gladys", capacity: 30, booked: 9, room: "Principale" },
    ],
    []
  );

  const [courses, setCourses] = useState(initialCourses);

  const prices = [
    { id: 1, name: "1 séance", price: 10, sessions: 1 },
    { id: 2, name: "10 séances", price: 65, sessions: 10 },
    { id: 3, name: "22 séances", price: 120, sessions: 22 },
    { id: 4, name: "Carte annuelle", price: 390, sessions: "illimité" },
  ];

  const dayOrder = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  const dayIndex = (day) => dayOrder.indexOf(day);
  const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

  const timeToMinutes = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };

  const genId = () => {
    try {
      return crypto.randomUUID();
    } catch {
      return String(Date.now()) + "-" + Math.random().toString(16).slice(2);
    }
  };

  const goTo = (view) => {
    setPreviousView(currentView);
    setCurrentView(view);
  };

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) || null,
    [courses, selectedCourseId]
  );

  const nextCourses = useMemo(() => {
    return [...courses]
      .sort((a, b) => dayIndex(a.day) - dayIndex(b.day) || timeToMinutes(a.time) - timeToMinutes(b.time))
      .slice(0, 4);
  }, [courses]);

  const groupedCourses = useMemo(() => {
    return courses.reduce((acc, c) => {
      if (!acc[c.day]) acc[c.day] = [];
      acc[c.day].push(c);
      return acc;
    }, {});
  }, [courses]);

  const getNextOccurrenceDate = (course) => {
    const jsDayMap = { Dimanche: 0, Lundi: 1, Mardi: 2, Mercredi: 3, Jeudi: 4, Vendredi: 5, Samedi: 6 };
    const targetDow = jsDayMap[course.day];
    const now = new Date();
    const [hh, mm] = course.time.split(":").map(Number);

    const base = new Date(now);
    base.setHours(hh, mm, 0, 0);

    const currentDow = now.getDay();
    let delta = targetDow - currentDow;
    if (delta < 0 || (delta === 0 && base <= now)) delta += 7;

    const next = new Date(now);
    next.setDate(now.getDate() + delta);
    next.setHours(hh, mm, 0, 0);
    return next;
  };

  const hoursUntil = (date) => (date.getTime() - Date.now()) / (1000 * 60 * 60);

  const validate = () => {
    const e = { name: "", email: "", phone: "" };

    if (!bookingData.name.trim()) e.name = "Veuillez renseigner votre nom.";
    if (!bookingData.email.trim()) e.email = "Veuillez renseigner votre email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingData.email.trim())) e.email = "Email invalide.";
    if (!bookingData.phone.trim()) e.phone = "Veuillez renseigner votre téléphone.";
    else if (!/^[0-9+\s().-]{8,}$/.test(bookingData.phone.trim())) e.phone = "Téléphone invalide.";

    setErrors(e);
    return !e.name && !e.email && !e.phone;
  };

  const handleSelectCourse = (course) => {
    const spotsLeft = clamp(course.capacity - course.booked, 0, course.capacity);
    if (spotsLeft <= 0) alert("Ce cours est complet. Vous serez ajouté à la liste d'attente.");
    setSelectedCourseId(course.id);
    goTo("booking");
  };

  const handleBooking = () => {
    if (!selectedCourse) return;
    if (!validate()) return;

    const isWaitlist = selectedCourse.booked >= selectedCourse.capacity;

    const newBooking = {
      id: genId(),
      createdAt: new Date().toISOString(),
      courseId: selectedCourse.id,
      courseSnapshot: selectedCourse,
      user: { ...bookingData },
      status: isWaitlist ? "Liste d'attente" : "Confirmé",
      paid: false,
    };

    setBookings((prev) => [...prev, newBooking]);

    if (!isWaitlist) {
      setCourses((prev) => prev.map((c) => (c.id === selectedCourse.id ? { ...c, booked: c.booked + 1 } : c)));
    }

    if (bookingData.payNow && !isWaitlist) setCurrentView("payment");
    else setCurrentView("confirmation");
  };

  const handlePayment = () => {
    setBookings((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i >= 0; i--) {
        const b = copy[i];
        if (b.courseId === selectedCourseId && b.status === "Confirmé" && !b.paid) {
          copy[i] = { ...b, paid: true };
          break;
        }
      }
      return copy;
    });
    setCurrentView("confirmation");
  };

  const promoteWaitlistIfAny = (courseId, updater) => {
    updater((prev) => {
      const copy = [...prev];
      const waitlistIdx = copy.findIndex((b) => b.courseId === courseId && b.status === "Liste d'attente");
      if (waitlistIdx !== -1) {
        copy[waitlistIdx] = { ...copy[waitlistIdx], status: "Confirmé" };
        setCourses((coursesPrev) => coursesPrev.map((c) => (c.id === courseId ? { ...c, booked: c.booked + 1 } : c)));
      }
      return copy;
    });
  };

  const cancelBooking = (bookingId) => {
    const b = bookings.find((x) => x.id === bookingId);
    if (!b) return;

    const course = courses.find((c) => c.id === b.courseId) || b.courseSnapshot;
    const courseDate = getNextOccurrenceDate(course);
    const canCancel = hoursUntil(courseDate) >= 4;

    if (!canCancel) {
      alert("Annulation impossible : moins de 4h avant le cours.");
      return;
    }

    setBookings((prev) => prev.filter((x) => x.id !== bookingId));

    if (b.status === "Confirmé") {
      setCourses((prev) => prev.map((c) => (c.id === b.courseId ? { ...c, booked: Math.max(0, c.booked - 1) } : c)));
      promoteWaitlistIfAny(b.courseId, setBookings);
    }
  };

  const resetBooking = () => {
    setSelectedCourseId(null);
    setBookingData({ name: "", email: "", phone: "", payNow: false });
    setErrors({ name: "", email: "", phone: "" });
    setCurrentView("home");
    setPreviousView("home");
  };

  // HOME
  if (currentView === "home") {
    return (
      <div className="min-h-screen bg-black">
        <div className="bg-gradient-to-b from-gray-900 to-black pt-8 pb-6 px-4">
          <div className="text-center mb-6">
            <div className="flex items-center justify-center mb-4">
              <div className="text-5xl font-black">
                <span className="text-white">P</span>
                <span className="text-blue-400">O</span>
                <span className="text-white">TENTIEL</span>
              </div>
            </div>
            <p className="text-blue-400 text-sm font-semibold tracking-wider">FITNESS MULHOUSE</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-4 mb-4">
            <div className="flex items-center text-white text-sm mb-2">
              <MapPin className="w-4 h-4 mr-2 text-blue-400" />
              <span>Espace Squash 3000, Mulhouse</span>
            </div>
            <div className="flex items-center text-white text-sm mb-2">
              <Phone className="w-4 h-4 mr-2 text-blue-400" />
              <span>06 71 22 05 51</span>
            </div>
            <div className="flex items-center text-white text-sm">
              <Mail className="w-4 h-4 mr-2 text-blue-400" />
              <span>yadupotentiel@gmail.com</span>
            </div>
          </div>
        </div>

        <div className="px-4 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => goTo("schedule")} className="bg-blue-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-600 transition-all shadow-lg">
              📅 Planning
            </button>
            <button onClick={() => goTo("prices")} className="bg-gray-800 text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-700 transition-all shadow-lg">
              💳 Tarifs
            </button>
          </div>

          <div className="grid grid-cols-1 mt-3">
            <button onClick={() => goTo("myBookings")} className="bg-gray-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 transition-all shadow-lg border border-gray-700">
              🧾 Mes réservations ({bookings.length})
            </button>
          </div>
        </div>

        <div className="px-4 pb-6">
          <h2 className="text-white text-xl font-bold mb-4">🔥 Cours à venir</h2>
          <div className="space-y-3">
            {nextCourses.map((course) => {
              const spotsLeft = clamp(course.capacity - course.booked, 0, course.capacity);
              const isFull = spotsLeft <= 0;

              return (
                <div key={course.id} onClick={() => handleSelectCourse(course)} className="bg-gray-800 rounded-xl p-4 hover:bg-gray-700 transition-all cursor-pointer">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-white font-bold text-lg">{course.name}</h3>
                      <p className="text-gray-400 text-sm">{course.day} • {course.time}</p>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${isFull ? "bg-red-500 text-white" : "bg-blue-500 text-white"}`}>
                      {isFull ? "COMPLET" : `${spotsLeft} places`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Coach: {course.coach}</span>
                    <ChevronRight className="w-5 h-5 text-blue-400" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // PLANNING
  if (currentView === "schedule") {
    return (
      <div className="min-h-screen bg-black pb-20">
        <div className="sticky top-0 bg-gray-900 p-4 shadow-lg z-10">
          <button onClick={() => setCurrentView("home")} className="text-blue-400 font-semibold mb-2">← Retour</button>
          <h1 className="text-white text-2xl font-bold">Planning des cours</h1>
        </div>

        <div className="p-4">
          {dayOrder.map((day) => {
            const dayCourses = groupedCourses[day];
            if (!dayCourses) return null;

            const sorted = [...dayCourses].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));

            return (
              <div key={day} className="mb-6">
                <h2 className="text-blue-400 text-xl font-bold mb-3">{day}</h2>
                <div className="space-y-3">
                  {sorted.map((course) => {
                    const spotsLeft = clamp(course.capacity - course.booked, 0, course.capacity);
                    const isFull = spotsLeft <= 0;
                    const pct = clamp((course.booked / course.capacity) * 100, 0, 100);

                    return (
                      <div key={course.id} onClick={() => handleSelectCourse(course)} className="bg-gray-800 rounded-xl p-4 cursor-pointer hover:bg-gray-700 transition-all">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-white font-bold text-lg">{course.name}</h3>
                            <p className="text-gray-400 text-sm">{course.time} • {course.duration} min</p>
                          </div>
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${isFull ? "bg-red-500" : "bg-green-500"} text-white`}>
                            {isFull ? "COMPLET" : `${spotsLeft} places`}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-gray-400 text-sm">
                            <User className="w-4 h-4 mr-2 text-blue-400" />
                            <span>{course.coach}</span>
                          </div>
                          <div className="text-gray-400 text-xs">{course.room}</div>
                        </div>

                        <div className="mt-3 w-full bg-gray-700 rounded-full h-2">
                          <div className={`h-2 rounded-full ${isFull ? "bg-red-500" : "bg-blue-500"}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // TARIFS
  if (currentView === "prices") {
    return (
      <div className="min-h-screen bg-black">
        <div className="sticky top-0 bg-gray-900 p-4 shadow-lg z-10">
          <button onClick={() => setCurrentView("home")} className="text-blue-400 font-semibold mb-2">← Retour</button>
          <h1 className="text-white text-2xl font-bold">Nos tarifs</h1>
        </div>

        <div className="p-4">
          <div className="space-y-4">
            {prices.map((price) => (
              <div key={price.id} className="bg-gray-800 rounded-xl p-6 border-2 border-gray-700">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-white font-bold text-xl">{price.name}</h3>
                  <span className="text-blue-400 font-black text-2xl">{price.price}€</span>
                </div>
                <p className="text-gray-400">
                  {price.sessions === "illimité" ? "Accès illimité pendant 1 an" : `${price.sessions} séance${price.sessions > 1 ? "s" : ""}`}
                </p>
                {price.sessions !== "illimité" && price.sessions > 1 && (
                  <p className="text-green-400 text-sm mt-2">💰 Soit {(price.price / price.sessions).toFixed(2)}€ la séance</p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 bg-blue-900 border border-blue-700 rounded-xl p-4">
            <p className="text-blue-200 text-sm">ℹ️ Les réservations sont gratuites. Vous pouvez payer sur place ou via l'application.</p>
          </div>
        </div>
      </div>
    );
  }

  // MES RÉSERVATIONS
  if (currentView === "myBookings") {
    const items = [...bookings].reverse();

    return (
      <div className="min-h-screen bg-black pb-10">
        <div className="sticky top-0 bg-gray-900 p-4 shadow-lg z-10">
          <button onClick={() => setCurrentView("home")} className="text-blue-400 font-semibold mb-2">← Retour</button>
          <h1 className="text-white text-2xl font-bold">Mes réservations</h1>
        </div>

        <div className="p-4">
          {items.length === 0 ? (
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 text-center">
              <p className="text-white font-bold">Aucune réservation</p>
              <p className="text-gray-400 mt-2">Réserve un cours depuis le planning.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((b) => {
                const course = courses.find((c) => c.id === b.courseId) || b.courseSnapshot;
                const nextDate = getNextOccurrenceDate(course);
                const canCancel = hoursUntil(nextDate) >= 4;

                return (
                  <div key={b.id} className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-white font-bold text-lg">{course.name}</h3>
                        <p className="text-gray-400 text-sm">{course.day} • {course.time} • Coach {course.coach}</p>
                        <p className="text-gray-500 text-xs mt-1">
                          {nextDate.toLocaleString("fr-FR", { weekday: "long", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })}
                        </p>

                        <div className="mt-3 flex items-center gap-2">
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${b.status === "Confirmé" ? "bg-green-600" : "bg-yellow-600"} text-white`}>
                            {b.status}
                          </span>
                          {b.paid && (
                            <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-600 text-white">
                              Payé
                            </span>
                          )}
                        </div>

                        <p className="text-gray-400 text-xs mt-3">
                          Participant : {b.user?.name || "-"} • {b.user?.email || "-"}
                        </p>
                      </div>

                      <button
                        onClick={() => cancelBooking(b.id)}
                        className={`shrink-0 px-3 py-2 rounded-lg font-bold text-sm flex items-center gap-2 ${
                          canCancel ? "bg-red-600 hover:bg-red-700 text-white" : "bg-gray-700 text-gray-300 cursor-not-allowed"
                        }`}
                        disabled={!canCancel}
                        title={canCancel ? "Annuler la réservation" : "Annulation impossible à moins de 4h"}
                      >
                        <X className="w-4 h-4" />
                        Annuler
                      </button>
                    </div>

                    {!canCancel && (
                      <p className="text-yellow-200 text-xs mt-3 bg-yellow-900 border border-yellow-700 rounded-lg p-2">
                        Annulation bloquée : moins de 4h avant le cours.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // BOOKING
  if (currentView === "booking") {
    if (!selectedCourse) return null;

    const spotsLeft = clamp(selectedCourse.capacity - selectedCourse.booked, 0, selectedCourse.capacity);
    const isWaitlist = spotsLeft <= 0;

    return (
      <div className="min-h-screen bg-black">
        <div className="sticky top-0 bg-gray-900 p-4 shadow-lg z-10">
          <button onClick={() => setCurrentView(previousView)} className="text-blue-400 font-semibold mb-2">← Retour</button>
          <h1 className="text-white text-2xl font-bold">Réserver</h1>
        </div>

        <div className="p-4">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-6 mb-6 shadow-xl">
            <h2 className="text-white text-2xl font-bold mb-4">{selectedCourse.name}</h2>
            <div className="space-y-2 text-white">
              <div className="flex items-center"><Calendar className="w-5 h-5 mr-3 text-blue-200" /><span>{selectedCourse.day}</span></div>
              <div className="flex items-center"><Clock className="w-5 h-5 mr-3 text-blue-200" /><span>{selectedCourse.time} • {selectedCourse.duration} min</span></div>
              <div className="flex items-center"><User className="w-5 h-5 mr-3 text-blue-200" /><span>Coach: {selectedCourse.coach}</span></div>
              <div className="flex items-center"><Users className="w-5 h-5 mr-3 text-blue-200" /><span>{spotsLeft} places restantes</span></div>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-blue-400 font-semibold mb-2">Nom complet *</label>
              <input
                type="text"
                value={bookingData.name}
                onChange={(e) => { setBookingData({ ...bookingData, name: e.target.value }); if (errors.name) setErrors((p) => ({ ...p, name: "" })); }}
                className={`w-full px-4 py-3 bg-gray-800 text-white border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.name ? "border-red-500" : "border-gray-700"}`}
                placeholder="Jean Dupont"
              />
              {errors.name && <p className="text-red-400 text-sm mt-2">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-blue-400 font-semibold mb-2">Email *</label>
              <input
                type="email"
                value={bookingData.email}
                onChange={(e) => { setBookingData({ ...bookingData, email: e.target.value }); if (errors.email) setErrors((p) => ({ ...p, email: "" })); }}
                className={`w-full px-4 py-3 bg-gray-800 text-white border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.email ? "border-red-500" : "border-gray-700"}`}
                placeholder="jean.dupont@email.com"
              />
              {errors.email && <p className="text-red-400 text-sm mt-2">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-blue-400 font-semibold mb-2">Téléphone *</label>
              <input
                type="tel"
                value={bookingData.phone}
                onChange={(e) => { setBookingData({ ...bookingData, phone: e.target.value }); if (errors.phone) setErrors((p) => ({ ...p, phone: "" })); }}
                className={`w-full px-4 py-3 bg-gray-800 text-white border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.phone ? "border-red-500" : "border-gray-700"}`}
                placeholder="06 12 34 56 78"
              />
              {errors.phone && <p className="text-red-400 text-sm mt-2">{errors.phone}</p>}
            </div>
          </div>

          <div className="bg-gray-800 rounded-xl p-4 mb-6">
            <label className="flex items-center cursor-pointer">
              <input type="checkbox" checked={bookingData.payNow} disabled={isWaitlist} onChange={(e) => setBookingData({ ...bookingData, payNow: e.target.checked })} className="w-5 h-5 text-blue-500 rounded focus:ring-2 focus:ring-blue-500 disabled:opacity-60" />
              <span className={`ml-3 font-semibold ${isWaitlist ? "text-gray-400" : "text-white"}`}>Payer maintenant (10€)</span>
            </label>
            <p className="text-gray-400 text-sm mt-2 ml-8">Vous pouvez aussi payer sur place</p>
          </div>

          <button onClick={handleBooking} className="w-full bg-blue-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-600 transition-all shadow-lg">
            Confirmer la réservation
          </button>
        </div>
      </div>
    );
  }

  // PAYMENT
  if (currentView === "payment") {
    if (!selectedCourse) return null;

    return (
      <div className="min-h-screen bg-black">
        <div className="sticky top-0 bg-gray-900 p-4 shadow-lg z-10">
          <button onClick={() => setCurrentView("booking")} className="text-blue-400 font-semibold mb-2">← Retour</button>
          <h1 className="text-white text-2xl font-bold flex items-center"><CreditCard className="w-6 h-6 mr-2" />Paiement</h1>
        </div>

        <div className="p-4">
          <div className="bg-gray-800 rounded-xl p-6 mb-6">
            <h3 className="text-white font-bold mb-2">Récapitulatif</h3>
            <p className="text-gray-400">{selectedCourse.name}</p>
            <p className="text-gray-400 text-sm">{selectedCourse.day} • {selectedCourse.time}</p>
            <p className="text-blue-400 text-2xl font-bold mt-4">10€</p>
          </div>

          <button onClick={handlePayment} className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-all shadow-lg">
            Simuler le paiement
          </button>
        </div>
      </div>
    );
  }

  // CONFIRMATION
  if (currentView === "confirmation") {
    if (!selectedCourse) return null;

    const latestBooking = [...bookings].reverse().find((b) => b.courseId === selectedCourseId) || null;
    const waitlist = latestBooking?.status === "Liste d'attente";

    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="max-w-lg w-full">
          <div className="bg-gray-900 rounded-2xl p-8 text-center shadow-2xl">
            <div className={`w-20 h-20 ${waitlist ? "bg-yellow-500" : "bg-green-500"} rounded-full flex items-center justify-center mx-auto mb-6`}>
              {waitlist ? <AlertCircle className="w-12 h-12 text-white" /> : <CheckCircle className="w-12 h-12 text-white" />}
            </div>

            <h2 className="text-white text-3xl font-bold mb-4">{waitlist ? "Sur liste d'attente" : "Réservation confirmée !"}</h2>
            <p className="text-gray-400 mb-8">{waitlist ? "Vous serez notifié si une place se libère" : "Votre place est réservée avec succès"}</p>

            <button onClick={() => setCurrentView("myBookings")} className="w-full bg-gray-800 text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-700 transition-all border border-gray-700 mb-3">
              Voir mes réservations
            </button>

            <button onClick={resetBooking} className="w-full bg-blue-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-600 transition-all">
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default PotentielFitnessApp;
