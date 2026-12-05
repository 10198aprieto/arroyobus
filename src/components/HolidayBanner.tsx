import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isHolidayVisible } from "@/lib/holiday";

export default function HolidayBanner() {
  const [show, setShow] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const update = () => setShow(isHolidayVisible(Date.now()));
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);
  if (!show) return null;
  return (
    <section aria-label="Felicitación de fiestas de ArroyoBus" className="holiday-banner" data-paused={paused}>
      <div className="holiday-inner">
        <div aria-hidden="true" className="holiday-tree">🎄</div>
        <div className="holiday-copy">
          <p className="holiday-eyebrow">ARROYOBUS · CONTIGO EN CADA PARADA</p>
          <p className="holiday-title">¡Felices fiestas! <span aria-hidden="true">✨</span></p>
          <p className="holiday-message">Que el 2027 te lleve a cosas bonitas. <span className="holiday-message-end">Nos vemos en la próxima parada. ❤️</span></p>
        </div>
        <div aria-hidden="true" className="holiday-year"><span>PRÓXIMA PARADA</span><strong>2027</strong><span>🎁 &nbsp; ⭐ &nbsp; ❄️</span></div>
        <Button variant="ghost" size="icon" className="holiday-pause" onClick={() => setPaused(!paused)} aria-label={paused ? "Reanudar animación festiva" : "Pausar animación festiva"} title={paused ? "Reanudar animación" : "Pausar animación"}>
          {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
        </Button>
      </div>
      <div aria-hidden="true" className="holiday-road"><span className="holiday-bus">🚌<span>✨</span></span></div>
    </section>
  );
}
