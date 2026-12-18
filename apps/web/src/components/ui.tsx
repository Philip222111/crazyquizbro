import { useI18n } from "../i18n/LanguageProvider";
import "./dialog.css";
import { SlidingIndicator } from "../design-system/SlidingIndicator";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  CircleAlert,
  Clock,
  Info,
  LoaderCircle,
  WifiOff,
  X,
} from "lucide-react";
import { worldStyle, worldTheme } from "../design-system/themes";

export type Tone =
  "neutral" | "success" | "danger" | "warning" | "info" | "brand";
type Variant =
  | "primary"
  | "secondary"
  | "ghost"
  | "outline"
  | "danger"
  | "action"
  | "reward";
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
}
export function Button({
  variant = "primary",
  loading,
  disabled,
  children,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`ds-button ds-button--${variant} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading && <Spinner decorative />}
      {children}
    </button>
  );
}
export function IconButton({
  label,
  ...props
}: ButtonProps & { label: string }) {
  return (
    <Button
      {...props}
      aria-label={label}
      className={`ds-icon-button ${props.className ?? ""}`}
    />
  );
}

type FieldProps = { label: string; hint?: string; error?: string };
function Field({
  label,
  hint,
  error,
  children,
}: FieldProps & { children: (id: string, hintId?: string) => ReactNode }) {
  const id = useId();
  const hintId = error || hint ? `${id}-hint` : undefined;
  return (
    <div className="ds-field">
      <label htmlFor={id}>{label}</label>
      {children(id, hintId)}
      {hintId && (
        <small id={hintId} className={error ? "ds-error-text" : undefined}>
          {error || hint}
        </small>
      )}
    </div>
  );
}
export function TextInput({
  label,
  hint,
  error,
  ...props
}: FieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
    type?: "text" | "search" | "password";
  }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id, hintId) => (
        <input
          {...props}
          id={id}
          className="ds-input"
          aria-describedby={hintId}
          aria-invalid={!!error || undefined}
        />
      )}
    </Field>
  );
}
export function PasswordInput(
  props: Omit<Parameters<typeof TextInput>[0], "type">,
) {
  return <TextInput {...props} type="password" />;
}
export function SearchInput(
  props: Omit<Parameters<typeof TextInput>[0], "type">,
) {
  return <TextInput {...props} type="search" />;
}
export function Textarea({
  label,
  hint,
  error,
  ...props
}: FieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id, hintId) => (
        <textarea
          {...props}
          id={id}
          className="ds-input"
          aria-describedby={hintId}
          aria-invalid={!!error || undefined}
        />
      )}
    </Field>
  );
}
export function Select({
  label,
  hint,
  error,
  children,
  ...props
}: FieldProps & Omit<SelectHTMLAttributes<HTMLSelectElement>, "id">) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id, hintId) => (
        <select
          {...props}
          id={id}
          className="ds-input"
          aria-describedby={hintId}
          aria-invalid={!!error || undefined}
        >
          {children}
        </select>
      )}
    </Field>
  );
}
type Choice = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
};
export function Checkbox({ label, ...props }: Choice) {
  return (
    <label className="ds-choice">
      <input {...props} type="checkbox" />
      {label}
    </label>
  );
}
export function Radio({ label, ...props }: Choice) {
  return (
    <label className="ds-choice">
      <input {...props} type="radio" />
      {label}
    </label>
  );
}
export function Switch({ label, ...props }: Choice) {
  return (
    <label className="ds-choice ds-switch">
      <input {...props} type="checkbox" role="switch" />
      <span aria-hidden="true" />
      {label}
    </label>
  );
}
export function Slider({ label, ...props }: Choice) {
  return (
    <Field label={label}>
      {(id) => <input {...props} id={id} type="range" />}
    </Field>
  );
}

export function Card({
  children,
  ref,
  className = "",
  style,
}: {
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div ref={ref} className={`ds-card ${className}`} style={style}>
      {children}
    </div>
  );
}
export function GamingCard({ children }: { children: ReactNode }) {
  return <Card className="ds-card--gaming">{children}</Card>;
}
export function StatCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: ReactNode;
  detail?: string;
}) {
  return (
    <Card>
      <p className="ds-muted">{label}</p>
      <strong className="ds-stat">{value}</strong>
      {detail && <p className="ds-muted">{detail}</p>}
    </Card>
  );
}
const toneIcons = {
  success: Check,
  danger: CircleAlert,
  warning: AlertTriangle,
  info: Info,
  neutral: Info,
  brand: Info,
};
export function StatusBadge({
  tone = "neutral",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  const Icon = toneIcons[tone];
  return (
    <span className={`ds-badge ds-tone--${tone}`}>
      <Icon size={13} aria-hidden="true" />
      {children}
    </span>
  );
}
export function CategoryBadge({
  slug,
  children,
}: {
  slug: string;
  children: ReactNode;
}) {
  const { icon: Icon } = worldTheme(slug);
  return (
    <span className="ds-badge ds-world-badge" style={worldStyle(slug)}>
      <Icon size={14} aria-hidden="true" />
      {children}
    </span>
  );
}
export function Tooltip({
  text,
  label,
  children,
}: {
  text: string;
  label: string;
  children: ReactNode;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <span
      className="ds-tooltip"
      data-expanded={visible || undefined}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement))
          setVisible(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setVisible(false);
      }}
    >
      <IconButton
        variant="ghost"
        label={label}
        aria-describedby={id}
        onClick={() => setVisible(true)}
      >
        {children}
      </IconButton>
      <span id={id} role="tooltip">
        {text}
      </span>
    </span>
  );
}

function percentage(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
}
export function ProgressBar({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  const current = percentage(value);
  return (
    <div className="ds-progress">
      <span>
        {label}
        <b>{current}%</b>
      </span>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <i style={{ width: `${current}%` }} />
      </div>
    </div>
  );
}
export function CircularProgress({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  const current = percentage(value);
  return (
    <div
      className="ds-ring"
      role="progressbar"
      aria-label={label}
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={100}
      style={{ "--progress": `${current}%` } as CSSProperties}
    >
      <span>{current}%</span>
    </div>
  );
}
export function Avatar({ name, src }: { name: string; src?: string }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  return (
    <span className="ds-avatar" title={name}>
      {src && failedSrc !== src ? (
        <img src={src} alt={name} onError={() => setFailedSrc(src)} />
      ) : (
        <span role="img" aria-label={name}>
          {name.trim().slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  );
}
export function AvatarGroup({ names }: { names: readonly string[] }) {
  const { t } = useI18n();
  return (
    <div className="ds-avatar-group" aria-label={t("Teilnehmende")}>
      {names.map((name, index) => (
        <Avatar key={`${name}-${index}`} name={name} />
      ))}
    </div>
  );
}
export function Divider() {
  return <hr className="ds-divider" />;
}
export function Skeleton() {
  return <div className="ds-skeleton" aria-hidden="true" />;
}
export function Spinner({ decorative = false }: { decorative?: boolean }) {
  const { t } = useI18n();
  return (
    <LoaderCircle
      className="ds-spinner"
      size={18}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : t("Wird geladen")}
    />
  );
}

export function Dialog({
  open,
  close,
  onClosed,
  title,
  children,
  variant = "dialog",
  size,
}: {
  open: boolean;
  close: () => void;
  onClosed?: () => void;
  title: string;
  children: ReactNode;
  variant?: "dialog" | "modal" | "drawer";
  size?: "compact" | "standard" | "wide";
}) {
  const { t } = useI18n();
  const node = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = node.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      dialog.showModal();
    }
    if (!open && dialog.open) {
      dialog.close();
      if (
        opener.current?.isConnected &&
        (document.activeElement === document.body ||
          dialog.contains(document.activeElement))
      ) {
        opener.current.focus({ preventScroll: true });
      }
      opener.current = null;
    }
  }, [open]);
  return (
    <dialog
      ref={node}
      className={`ds-dialog ds-dialog--${variant}`}
      data-size={size}
      aria-labelledby={titleId}
      onClose={onClosed}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="ds-dialog-heading">
        <h3 id={titleId}>{title}</h3>
        <IconButton label={t("Schliessen")} variant="ghost" onClick={close}>
          <X size={18} />
        </IconButton>
      </div>
      {children}
    </dialog>
  );
}
type OverlayProps = Omit<Parameters<typeof Dialog>[0], "variant">;
export function Modal(props: OverlayProps) {
  return <Dialog {...props} variant="modal" />;
}
export function Drawer(props: OverlayProps) {
  return <Dialog {...props} variant="drawer" />;
}
export function ConfirmationDialog({
  confirm,
  children,
  ...props
}: OverlayProps & { confirm: () => void }) {
  const { t } = useI18n();
  return (
    <Dialog {...props}>
      {children}
      <div className="ds-actions">
        <Button variant="outline" onClick={props.close}>
          {t("Abbrechen")}
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            confirm();
            props.close();
          }}
        >
          {t("Bestätigen")}
        </Button>
      </div>
    </Dialog>
  );
}
type MenuProps = {
  label: string;
  choices: readonly { label: string; select: () => void }[];
};
function Menu({
  label,
  choices,
  contextual,
}: MenuProps & { contextual?: boolean }) {
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  function dismiss() {
    if (details.current) details.current.open = false;
    summary.current?.focus();
  }
  return (
    <details
      ref={details}
      className="ds-dropdown"
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget) &&
          details.current
        )
          details.current.open = false;
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && details.current?.open) {
          event.stopPropagation();
          dismiss();
        }
      }}
      onContextMenu={
        contextual
          ? (event) => {
              if (details.current) {
                event.preventDefault();
                details.current.open = true;
                summary.current?.focus();
              }
            }
          : undefined
      }
    >
      <summary ref={summary}>
        {label}
        <ChevronDown size={14} aria-hidden="true" />
      </summary>
      <div className="ds-dropdown-items">
        {choices.map(({ label: item, select }) => (
          <Button
            key={item}
            variant="ghost"
            onClick={() => {
              select();
              dismiss();
            }}
          >
            {item}
          </Button>
        ))}
      </div>
    </details>
  );
}
export function Dropdown(props: MenuProps) {
  return <Menu {...props} />;
}
export function ContextMenu(props: MenuProps) {
  return <Menu {...props} contextual />;
}

export function Tabs({
  tabs,
  label,
  selectedIndex,
  onSelect,
}: {
  tabs: readonly { label: string; count?: number; content: ReactNode }[];
  label: string;
  selectedIndex?: number;
  onSelect?: (index: number) => void;
}) {
  const [internalIndex, setInternalIndex] = useState(0);
  const index = selectedIndex ?? internalIndex;
  function setIndex(next: number) {
    if (selectedIndex === undefined) setInternalIndex(next);
    onSelect?.(next);
  }
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = Math.min(index, tabs.length - 1);
  return (
    <div className="ds-tabs">
      <div role="tablist" aria-label={label}>
        <SlidingIndicator selector='[aria-selected="true"]' watch={selected} />
        {tabs.map((tab, position) => (
          <button
            type="button"
            key={tab.label}
            ref={(node) => {
              refs.current[position] = node;
            }}
            id={`${id}-t-${position}`}
            role="tab"
            aria-selected={selected === position}
            aria-controls={`${id}-p-${position}`}
            tabIndex={selected === position ? 0 : -1}
            onClick={() => setIndex(position)}
            onKeyDown={(event) => {
              const next = {
                ArrowRight: (position + 1) % tabs.length,
                ArrowLeft: (position + tabs.length - 1) % tabs.length,
                Home: 0,
                End: tabs.length - 1,
              }[event.key];
              if (next === undefined) return;
              event.preventDefault();
              setIndex(next);
              refs.current[next]?.focus();
            }}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span className="ds-tab-count">{tab.count}</span>
            )}
          </button>
        ))}
      </div>
      {tabs.map((tab, position) => (
        <div
          key={tab.label}
          id={`${id}-p-${position}`}
          role="tabpanel"
          aria-labelledby={`${id}-t-${position}`}
          tabIndex={0}
          hidden={selected !== position}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
export function Accordion({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <details className="ds-accordion">
      <summary>
        {title}
        <ChevronDown size={15} aria-hidden="true" />
      </summary>
      <div>{children}</div>
    </details>
  );
}
export function Toast({
  message,
  dismiss,
}: {
  message?: string;
  dismiss: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="ds-toast-region">
      <div role="status">
        {message && (
          <div className="ds-toast">
            <Check size={17} />
            {message}
          </div>
        )}
      </div>
      {message && (
        <IconButton
          label={t("Meldung schliessen")}
          onClick={dismiss}
          variant="ghost"
        >
          <X size={16} />
        </IconButton>
      )}
    </div>
  );
}
export function Alert({
  title,
  children,
  tone = "info",
}: {
  title: string;
  children: ReactNode;
  tone?: Tone;
}) {
  const Icon = toneIcons[tone];
  return (
    <div className={`ds-alert ds-tone--${tone}`}>
      <Icon size={19} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <div>{children}</div>
      </div>
    </div>
  );
}
type StateProps = { title: string; children: ReactNode; action?: ReactNode };
function State({
  title,
  children,
  action,
  icon,
}: StateProps & { icon: ReactNode }) {
  return (
    <div className="ds-state">
      {icon}
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
export function LoadingState(props: StateProps) {
  return (
    <div role="status">
      <State {...props} icon={<Spinner decorative />} />
    </div>
  );
}
export function EmptyState(props: StateProps) {
  return <State {...props} icon={<Info size={22} aria-hidden="true" />} />;
}
export function ErrorState(props: StateProps) {
  return (
    <State {...props} icon={<CircleAlert size={22} aria-hidden="true" />} />
  );
}
export function OfflineState(props: StateProps) {
  return <State {...props} icon={<WifiOff size={22} aria-hidden="true" />} />;
}
export function MaintenanceState(props: StateProps) {
  return (
    <State {...props} icon={<AlertTriangle size={22} aria-hidden="true" />} />
  );
}
export function ComingSoonState(props: StateProps) {
  return <State {...props} icon={<Clock size={22} aria-hidden="true" />} />;
}
