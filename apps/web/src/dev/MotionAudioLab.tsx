import { useRef, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { audio } from "../audio/AudioService";
import { cues, type AudioCue } from "../audio/cues";
import type { ShellContext } from "../app/Shell";
import { PageLayout } from "../app/PageLayout";
import { Button, Card, StatusBadge, Switch } from "../components/ui";
import {
  GameFeedback,
  feedbackEvents,
  type FeedbackEvent,
} from "../design-system/GameFeedback";
import { AudioOptions, DisplayOptions } from "../settings/SettingsOptions";

const events = Object.keys(feedbackEvents) as FeedbackEvent[];

export default function MotionAudioLab() {
  const { prefs, update } = useOutletContext<ShellContext>();
  const [feedback, setFeedback] = useState<{
    event: FeedbackEvent;
    sequence: number;
  }>();
  const [cinematic, setCinematic] = useState(false);
  const [sound, setSound] = useState<AudioCue>("planet");
  const [soundStatus, setSoundStatus] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <PageLayout title="Animation und Audio">
      <Card>
        <StatusBadge tone="warning">Entwicklungsvorschau</StatusBadge>
        <p>Die Spielereignisse in dieser Ansicht sind Beispiele.</p>
      </Card>
      <Card>
        <h2>Spielereignisse</h2>
        <div className="settings-options">
          <Switch
            label="Cinematic-Akzent"
            checked={cinematic}
            onChange={(event) => setCinematic(event.target.checked)}
          />
          <div className="ds-actions" data-sound="off">
            {events.map((event) => (
              <Button
                key={event}
                variant="outline"
                onClick={(click) => {
                  trigger.current = click.currentTarget;
                  setFeedback((current) => ({
                    event,
                    sequence: (current?.sequence ?? 0) + 1,
                  }));
                  void audio.play(event);
                }}
              >
                {feedbackEvents[event][0]}
              </Button>
            ))}
          </div>
          {feedback && (
            <GameFeedback
              key={feedback.sequence}
              event={feedback.event}
              cinematic={cinematic}
              detail={
                feedback.event === "points"
                  ? "Beispiel · +120 Punkte"
                  : undefined
              }
              onDismiss={() => {
                setFeedback(undefined);
                trigger.current?.focus();
              }}
            />
          )}
        </div>
      </Card>
      <Card>
        <h2>Audioereignisse</h2>
        <div className="settings-options" data-sound="off">
          <label className="settings-select">
            <span>Soundeffekt</span>
            <select
              value={sound}
              onChange={(event) => setSound(event.target.value as AudioCue)}
            >
              {Object.keys(cues).map((id) => (
                <option key={id}>{id}</option>
              ))}
            </select>
          </label>
          <Button
            variant="outline"
            onClick={async () =>
              setSoundStatus(
                (await audio.play(sound))
                  ? "Soundeffekt abgespielt."
                  : "Audio und Lautstärke prüfen.",
              )
            }
          >
            Soundeffekt abspielen
          </Button>
          <p role="status">{soundStatus}</p>
        </div>
        <AudioOptions />
      </Card>
      <Card>
        <h2>Darstellung</h2>
        <DisplayOptions value={prefs} change={update} />
      </Card>
      <Card>
        <h2>Rückmeldung und Seitenwechsel</h2>
        <div className="ds-actions">
          <Button
            variant="outline"
            data-sound="off"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                setCopyStatus("Adresse kopiert.");
                void audio.play("success");
              } catch {
                setCopyStatus("Die Adresse konnte nicht kopiert werden.");
                void audio.play("error");
              }
            }}
          >
            Adresse der Vorschau kopieren
          </Button>
          <Link className="ds-button ds-button--outline" to="/universe">
            Zum Wissensuniversum
          </Link>
        </div>
        <p role="status">{copyStatus}</p>
      </Card>
    </PageLayout>
  );
}
