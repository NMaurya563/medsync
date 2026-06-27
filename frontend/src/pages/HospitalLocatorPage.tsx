import { useState } from "react";
import { Bookmark, Clock3, MapPin, Phone, Search, Star } from "lucide-react";
import { FeaturePage, Badge, Card } from "./_shared";
import { useHospitals, useToggleHospitalSaved } from "../services/hooks";
export function HospitalLocatorPage() {
  const hospitals = useHospitals();
  const toggle = useToggleHospitalSaved();
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("All specialties");
  const data = hospitals.data ?? [];
  const specialties = [
    "All specialties",
    ...Array.from(new Set(data.flatMap((item) => item.specialties))),
  ];
  const filtered = data.filter(
    (item) =>
      `${item.name} ${item.area} ${item.specialties.join(" ")}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (specialty === "All specialties" || item.specialties.includes(specialty)),
  );
  return (
    <>
      <FeaturePage
        eyebrow="FIND CARE"
        title="Sample hospital directory"
        description="Explore sample hospital records. Locations and availability are not verified live."
      />
      <div className="locator-search">
        <Search size={18} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search hospitals, specialties, or areas"
          aria-label="Search hospitals"
        />
      </div>
      <div className="filter-pills hospital-filters">
        {specialties.map((item) => (
          <button
            type="button"
            className={specialty === item ? "selected" : ""}
            key={item}
            onClick={() => setSpecialty(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="locator-layout">
        <div className="hospital-list">
          {filtered.map((hospital) => (
            <Card className="hospital-card" key={hospital.id}>
              <div className="hospital-top">
                <div className="hospital-mark">
                  <MapPin size={20} />
                </div>
                <button
                  type="button"
                  className={
                    hospital.saved ? "saved icon-button" : "icon-button"
                  }
                  onClick={() => toggle.mutate(hospital.id)}
                  aria-label={`Save ${hospital.name}`}
                >
                  <Bookmark
                    size={18}
                    fill={hospital.saved ? "currentColor" : "none"}
                  />
                </button>
              </div>
              <h3>{hospital.name}</h3>
              <p>
                <MapPin size={14} /> {hospital.area} · {hospital.distance}
              </p>
              <div className="specialties">
                {hospital.specialties.map((item) => (
                  <Badge key={item} tone="ink">
                    {item}
                  </Badge>
                ))}
              </div>
              <div className="hospital-contact">
                <span>
                  <Clock3 size={14} /> {hospital.open}
                </span>
                <a href={`tel:${hospital.phone}`}>
                  <Phone size={14} /> Call
                </a>
                <span>
                  <Star size={14} fill="currentColor" /> 4.8
                </span>
              </div>
            </Card>
          ))}
          {!filtered.length ? (
            <div className="empty-state">
              No care locations match that search.
            </div>
          ) : null}
        </div>
        <div className="map-placeholder">
          <div className="map-grid" />
          <div className="map-pin pin-one">
            <MapPin size={19} />
          </div>
          <div className="map-pin pin-two">
            <MapPin size={19} />
          </div>
          <div className="map-pin pin-three">
            <MapPin size={19} />
          </div>
          <div className="map-label">
            <MapPin size={15} /> Care near Pune
          </div>
        </div>
      </div>
    </>
  );
}
