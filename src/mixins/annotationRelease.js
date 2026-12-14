/**
 * NCBI annotation releases of a transcript on a reference, from its `annotation_releases`
 * ({assembly: NCBI release name}, e.g., {GRCh38: "RS_2026_11"}) and, if it is not in the newest
 * release of an assembly, its `last_annotation_release` ({assembly: last release date, or null if never
 * annotated there}), e.g., NM_182705.2 on NC_000017.11: {GRCh38: "20230315"}.
 */
function matches(assembly, group) {
  // E.g., "T2T-CHM13v2" for the "T2T" group; any assembly without a group.
  return !group || assembly.toUpperCase().startsWith(group.toUpperCase());
}

function byAssembly([x], [y]) {
  // Newest assembly first: GRCh38, T2T, GRCh37 (as the groups).
  const order = (a) => {
    const i = ["GRCH38", "T2T", "GRCH37"].findIndex((g) => matches(a, g));
    return i < 0 ? 3 : i;
  };
  return order(x) - order(y);
}

export default {
  methods: {
    isOlder(option, group) {
      // Without a group: in all its assemblies (e.g., not if still in the GRCh38 one).
      const older = Object.keys(option.last_annotation_release || {});
      if (!group && option.assemblies && option.assemblies.length) {
        return option.assemblies.every((a) => older.includes(a));
      }
      return older.some((a) => matches(a, group));
    },
    currentReleases(options, group) {
      // The assemblies the options are still annotated in, newest first, with the names of the
      // releases and of their assemblies if known, e.g.,
      // [{assembly: "GRCh38", label: "GRCh38.p14", releases: ["RS_2026_11"]}].
      const current = {};
      options.forEach((o) => {
        const releases = o.annotation_releases || {};
        const names = o.annotation_assemblies || {};
        (o.assemblies || Object.keys({ ...releases, ...names }))
          .filter(
            (a) =>
              matches(a, group) && !(a in (o.last_annotation_release || {})),
          )
          .forEach((a) => {
            current[a] = current[a] || { releases: [], names: [] };
            for (const [list, name] of [
              [current[a].releases, releases[a]],
              [current[a].names, names[a]],
            ]) {
              if (name && !list.includes(name)) list.push(name);
            }
          });
      });
      return Object.entries(current)
        .sort(byAssembly)
        .map(([assembly, { releases, names }]) => ({
          assembly,
          label: names.join(", ") || assembly,
          releases,
        }));
    },
    releasesText(releases) {
      // E.g., "Annotation release RS_2026_11", under the assembly.
      if (!releases.length) return "";
      return `Annotation release${releases.length > 1 ? "s" : ""} ${releases.join(", ")}`;
    },
    olderGroups(options) {
      // The older options per assembly and last release, newest first, each by its latest
      // one (not annotated at all last); see otherLastAnnotationReleases for the rest.
      const groups = {};
      options.forEach((o) => {
        const [assembly, date] =
          Object.entries(o.last_annotation_release || {}).sort(([, x], [, y]) =>
            (y || "").localeCompare(x || ""),
          )[0] || [];
        if (!assembly) return;
        const key = `${assembly} ${date}`;
        groups[key] = groups[key] || {
          key,
          assembly,
          date,
          name: (o.annotation_releases || {})[assembly],
          // E.g., "GRCh38.p12" for 109.20180213.
          label: (o.annotation_assemblies || {})[assembly] || assembly,
          options: [],
        };
        groups[key].options.push(o);
      });
      return Object.values(groups).sort((x, y) =>
        (y.date || "").localeCompare(x.date || ""),
      );
    },
    otherLastAnnotationReleases(option, assembly) {
      // E.g., {GRCh37: "20190906"} for an option in the GRCh38 group of its older ones.
      return Object.fromEntries(
        Object.entries(option.last_annotation_release || {}).filter(
          ([a]) => a !== assembly,
        ),
      );
    },
    lastAnnotatedText({ date, name }) {
      // E.g., "Last annotated in annotation release 109.20180213", under the assembly.
      if (!date) return "Not annotated";
      return name
        ? `Last annotated in annotation release ${name}`
        : `Last annotated ${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;
    },
    referenceHeading(reference) {
      // E.g., "GRCh38, annotation release RS_2026_11"; older releases only by assembly.
      return reference.assemblies
        .map((a) => [a])
        .sort(byAssembly)
        .map(([a]) => {
          const name = (reference.annotation_releases || {})[a];
          return name && !(a in (reference.last_annotation_release || {}))
            ? `${(reference.annotation_assemblies || {})[a] || a}, annotation release ${name}`
            : a;
        })
        .join("; ");
    },
    lastAnnotationReleaseText(lastRelease, annotationReleases, named = false) {
      // E.g., "Last annotated in RS_2023_03 (2023-03-15).", or with "GRCh37: " if named.
      const entries = Object.entries(lastRelease);
      return entries
        .map(([assembly, release]) => {
          if (!release) return `Not annotated in ${assembly}.`;
          const name = (annotationReleases || {})[assembly];
          const date = `${release.slice(0, 4)}-${release.slice(4, 6)}-${release.slice(6, 8)}`;
          const text = name
            ? `last annotated in ${name} (${date}).`
            : `last annotated ${date}.`;
          return entries.length > 1 || named
            ? `${assembly}: ${text}`
            : text[0].toUpperCase() + text.slice(1);
        })
        .join(" ");
    },
  },
};
