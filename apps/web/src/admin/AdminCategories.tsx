import { categoryName } from "../i18n/categories";
import { useI18n } from "../i18n/LanguageProvider";
import { useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { allowed, categoryIcons, type AuthUser } from "@mindclash/shared";
import { CategoryCard } from "../components/gaming";
import { changeAdmin, useAdminQuery } from "./admin-api";
import {
  Action,
  Feedback,
  Fields,
  Heading,
  Text,
  type Row,
} from "./AdminComponents";

type Category = Row & {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  active: boolean;
  archivedAt: string | null;
  _count: {
    children: number;
    questions: number;
    rounds: number;
    playerPreferences: number;
  };
};
export function Categories({ owner }: { owner: string }) {
  const { t, locale } = useI18n();
  const q = useAdminQuery<{ items: Category[]; truncated: boolean }>(
    "categories",
    owner,
  );
  const [filter, setFilter] = useState("");
  if (!q.data) return <Feedback error={q.error} />;
  const { items, truncated } = q.data;
  const byParent = new Map<string | null, Category[]>();
  for (const row of items)
    byParent.set(row.parentId, [...(byParent.get(row.parentId) ?? []), row]);
  const matching = (item: Category) =>
    categoryName(item.slug, locale, item.name)
      .toLocaleLowerCase(locale)
      .includes(filter.toLocaleLowerCase(locale)) ||
    item.slug.includes(filter.toLowerCase());
  const tree = (rows: Category[]): ReactNode => (
    <ul>
      {rows.map((row) => {
        const children = byParent.get(row.id);
        const label = (
          <Link to={"/admin/categories/" + row.id}>
            {categoryName(row.slug, locale, row.name)}{" "}
            <small>
              {row.archivedAt
                ? t("Archiviert")
                : row.active
                  ? t("Aktiv")
                  : t("Inaktiv")}
            </small>
          </Link>
        );
        return (
          <li key={row.id}>
            {children?.length ? (
              <details>
                <summary>{label}</summary>
                {tree(children)}
              </details>
            ) : (
              label
            )}
          </li>
        );
      })}
    </ul>
  );
  return (
    <>
      <div className="admin-actions">
        <label>
          {t("Baum durchsuchen")}
          <input value={filter} onChange={(e) => setFilter(e.target.value)} />
        </label>
        <CategoryEditor owner={owner} parents={items} reload={q.reload} />
      </div>
      {truncated && (
        <p>{t("Die Ansicht ist auf 2’000 Kategorien begrenzt.")}</p>
      )}
      <section className="admin-tree" aria-label={t("Kategoriehierarchie")}>
        {filter ? (
          <ul>
            {items.filter(matching).map((row) => (
              <li key={row.id}>
                <Link to={"/admin/categories/" + row.id}>
                  {categoryName(row.slug, locale, row.name)}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          tree(byParent.get(null) ?? [])
        )}
      </section>
    </>
  );
}
export function CategoryDetail({ admin }: { admin: AuthUser }) {
  const { t, locale } = useI18n();
  const { id } = useParams();
  const q = useAdminQuery<Category>("categories/" + id, admin.id);
  const parents = useAdminQuery<{ items: Category[] }>("categories", admin.id);
  if (!allowed(admin.role, "categories.read"))
    return <Heading title={t("Zugriff verweigert")} />;
  if (!q.data) return <Feedback error={q.error} />;
  const item = q.data;
  return (
    <>
      <Heading title={categoryName(item.slug, locale, item.name)} />
      <section className="admin-panel">
        <Fields
          data={item}
          keys={[
            "slug",
            "description",
            "active",
            "archivedAt",
            "sortOrder",
            "themeColor",
            "iconRef",
          ]}
        />
        <h2>{t("Abhängigkeiten")}</h2>
        <Fields
          data={item._count}
          keys={["children", "questions", "rounds", "playerPreferences"]}
        />
        {!item.archivedAt && allowed(admin.role, "categories.manage") && (
          <div className="admin-actions">
            {parents.data && (
              <CategoryEditor
                owner={admin.id}
                parents={parents.data.items.filter((row) => row.id !== id)}
                item={item}
                reload={q.reload}
              />
            )}
            <Action
              title={t("Kategorie archivieren")}
              submit={async (data) => {
                await changeAdmin("categories/" + id + "/archive", admin.id, {
                  reason: data.get("reason"),
                });
                q.reload();
              }}
            >
              <p>
                {t(
                  "Archivierung blendet die Kategorie öffentlich aus. Referenzen bleiben gespeichert. Unterkategorien müssen zuerst archiviert sein.",
                )}
              </p>
              <Text name="reason" label={t("Begründung")} required />
            </Action>
          </div>
        )}
      </section>
    </>
  );
}
function CategoryEditor({
  owner,
  parents,
  item,
  reload,
}: {
  owner: string;
  parents: Category[];
  item?: Category;
  reload: () => void;
}) {
  const { t, locale } = useI18n();
  const [name, setName] = useState(item?.name ?? "");
  const [slug, setSlug] = useState(item?.slug ?? "");
  return (
    <Action
      title={item ? t("Kategorie bearbeiten") : t("Kategorie erstellen")}
      submit={async (data) => {
        const parent = String(data.get("parentId") ?? "");
        const body = {
          name: data.get("name"),
          slug: data.get("slug"),
          description: data.get("description"),
          parentId: parent || null,
          sortOrder: Number(data.get("sortOrder")),
          active: data.has("active"),
          iconRef: data.get("iconRef"),
          themeColor: data.get("themeColor"),
          reason: data.get("reason"),
        };
        await changeAdmin(
          item ? "categories/" + item.id : "categories",
          owner,
          body,
          item ? "patch" : "post",
        );
        reload();
      }}
    >
      <label>
        {t("Name")}
        <input
          name="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        {t("Slug")}
        <input
          name="slug"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
          required
        />
      </label>
      <CategoryCard title={name || t("Kategorie")} slug={slug} />
      <Text
        name="description"
        label={t("Beschreibung")}
        initial={String(item?.description ?? "")}
        required
      />
      <label>
        {t("Übergeordnete Kategorie")}
        <select name="parentId" defaultValue={item?.parentId ?? ""}>
          <option value="">{t("Hauptkategorie")}</option>
          {parents
            .filter((p) => !p.archivedAt)
            .map((row) => (
              <option key={row.id} value={row.id}>
                {categoryName(row.slug, locale, row.name)}
              </option>
            ))}
        </select>
      </label>
      <Text
        name="sortOrder"
        type="number"
        label={t("Sortierung")}
        initial={Number(item?.sortOrder ?? 0)}
        required
      />
      <Text
        name="themeColor"
        type="color"
        label={t("Themenfarbe")}
        initial={String(item?.themeColor ?? "#bba5ff")}
        required
      />
      <Text
        name="iconRef"
        label={t("Symbol")}
        options={categoryIcons}
        initial={String(item?.iconRef ?? "globe")}
        required
      />
      <label>
        <input
          type="checkbox"
          name="active"
          defaultChecked={item?.active ?? true}
        />{" "}
        {t("Aktiv")}
      </label>
      <Text name="reason" label={t("Begründung")} required />
    </Action>
  );
}
