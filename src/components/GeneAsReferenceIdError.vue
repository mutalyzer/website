<template>
  <v-sheet class="pt-5 pr-10 pb-8 pl-10" color="orange-lighten-5">
    <div>
      <p>
        Reference
        <code>{{ error.gene }}</code>
        has been identified as a gene on the {{ referenceLabel }}
        <span v-for="(chr, index) in error.chr_ids" :key="chr"
          ><code>{{ chr }}</code
          ><template v-if="index < error.chr_ids.length - 2">, </template
          ><template v-else-if="index === error.chr_ids.length - 2">{{
            error.chr_ids.length === 2 ? " and " : ", and "
          }}</template></span
        >.
      </p>
      <p v-if="error.note" class="mt-4">
        <v-icon size="small" color="warning" class="mr-1">
          mdi-alert-circle
        </v-icon>
        <span v-for="(part, index) in error.note.split('`')" :key="index"
          ><code v-if="index % 2">{{ part }}</code
          ><template v-else>{{ part }}</template></span
        >
      </p>
      <p
        v-if="currentAssemblies.length || olderCount"
        class="mt-4 font-weight-medium"
      >
        Did you mean one of the following descriptions?
      </p>
      <div>
        <v-sheet
          v-for="assembly_id in currentAssemblies"
          :key="assembly_id"
          border
          class="pa-4 my-4"
        >
          <div
            v-for="heading in getAssemblyHeadings(
              error.options[assembly_id],
              assembly_id,
            )"
            :key="heading.title"
            class="mb-2"
          >
            <div class="text-subtitle-1 font-weight-medium">
              {{ heading.title }}
            </div>
            <div
              v-if="heading.subtitle"
              class="text-body-2 text-medium-emphasis"
            >
              {{ heading.subtitle }}
            </div>
          </div>
          <Description
            v-for="(option, ind) in getVisibleOptions(
              error.options[assembly_id],
              assembly_id,
            )"
            :key="ind"
            :description="option.description"
            css_class="other-description-link"
            :to_name="'Normalizer'"
            :to_params="{ descriptionRouter: option.description }"
            :tag="convertOptionToTag(option)"
          />
          <v-btn
            v-if="
              getHiddenCount(error.options[assembly_id], assembly_id) > 0 ||
              expandedAssemblies[assembly_id]
            "
            variant="text"
            size="small"
            color="primary"
            class="text-uppercase mt-2"
            :append-icon="
              expandedAssemblies[assembly_id]
                ? 'mdi-chevron-up'
                : 'mdi-chevron-down'
            "
            @click="
              expandedAssemblies[assembly_id] =
                !expandedAssemblies[assembly_id]
            "
          >
            {{
              expandedAssemblies[assembly_id]
                ? "Show less"
                : `Show ${getHiddenCount(error.options[assembly_id], assembly_id)} more`
            }}
          </v-btn>
        </v-sheet>
      </div>
      <div v-if="olderCount">
        <v-btn
          variant="text"
          size="small"
          color="primary"
          class="text-uppercase px-0"
          :append-icon="showOlder ? 'mdi-chevron-up' : 'mdi-chevron-down'"
          @click="showOlder = !showOlder"
        >
          Previously annotated transcripts ({{ olderCount }})
        </v-btn>
        <template v-if="showOlder">
          <v-sheet
            v-for="olderGroup in olderGroupsAll"
            :key="olderGroup.key"
            border
            class="pa-4 my-4"
          >
            <div class="mb-2">
              <div class="text-subtitle-1 font-weight-medium">
                {{
                  olderGroup.organism
                    ? `${olderGroup.organism}: ${olderGroup.label}`
                    : olderGroup.label
                }}
              </div>
              <div class="text-body-2 text-medium-emphasis">
                {{ lastAnnotatedText(olderGroup) }}
              </div>
            </div>
            <template v-for="(option, ind) in olderGroup.options" :key="ind">
              <Description
                :description="option.description"
                css_class="other-description-link"
                :to_name="'Normalizer'"
                :to_params="{ descriptionRouter: option.description }"
              />
              <!-- E.g., also last annotated in GRCh37. -->
              <div
                v-if="
                  Object.keys(
                    otherLastAnnotationReleases(option, olderGroup.assembly),
                  ).length
                "
                class="text-caption text-medium-emphasis ml-3 mb-2"
              >
                <v-icon size="x-small" class="mr-1">mdi-history</v-icon
                >{{
                  lastAnnotationReleaseText(
                    otherLastAnnotationReleases(option, olderGroup.assembly),
                    option.annotation_releases,
                    true,
                  )
                }}
              </div>
            </template>
          </v-sheet>
        </template>
      </div>
      <PartialOptionNotes :options="partialOptions" />
    </div>
  </v-sheet>
</template>

<script>
import Description from "./Description.vue";
import PartialOptionNotes from "./PartialOptionNotes.vue";
import annotationRelease from "../mixins/annotationRelease.js";

export default {
  name: "GeneAsReferenceIdError",
  components: {
    Description,
    PartialOptionNotes,
  },
  mixins: [annotationRelease],
  props: {
    error: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      expandedAssemblies: {},
      showOlder: false,
    };
  },
  computed: {
    referenceLabel() {
      return this.error.chr_ids.length === 1
        ? "reference sequence"
        : "reference sequences";
    },
    currentAssemblies() {
      return this.getOrderedAssemblies(this.error.options).filter(
        (a) => this.getCurrentOptions(this.error.options[a], a).length,
      );
    },
    partialOptions() {
      return this.getOrderedAssemblies(this.error.options).flatMap((a) =>
        this.error.options[a].filter((o) => o.partial),
      );
    },
    olderGroupsAll() {
      // Per last release, by the latest one of each (e.g., GRCh37 for KIR2DL4
      // NM_001080772.2 on NW_003571060.1, never annotated in GRCh38).
      const older = this.getOrderedAssemblies(this.error.options).flatMap((a) =>
        this.getSortedOptions(this.error.options[a]).filter(
          (o) => !o.partial && this.isOlder(o, a),
        ),
      );
      return this.olderGroups(older).map((olderGroup) => ({
        ...olderGroup,
        organism: olderGroup.options[0].organism,
      }));
    },
    olderCount() {
      return this.olderGroupsAll.reduce(
        (count, olderGroup) => count + olderGroup.options.length,
        0,
      );
    },
  },
  methods: {
    getAssemblyHeadings(options, assembly_id) {
      // E.g., [{title: "Homo sapiens (human): GRCh38.p14", subtitle: "Annotation release RS_2026_11"}].
      const organism = options && options.length && options[0].organism;
      const headings = this.currentReleases(
        this.getCurrentOptions(options, assembly_id),
        assembly_id,
      ).map((r) => ({
        title: r.label,
        subtitle: this.releasesText(r.releases),
      }));
      if (!headings.length) {
        const title = assembly_id === "null" ? "Assembly unknown" : assembly_id;
        headings.push({ title, subtitle: "" });
      }
      return headings.map((h) => ({
        ...h,
        title: organism ? `${organism}: ${h.title}` : h.title,
      }));
    },
    getCurrentOptions(options, assembly_id) {
      // Not those partial on the reference: they are only mentioned below.
      return (options || []).filter(
        (o) => !o.partial && !this.isOlder(o, assembly_id),
      );
    },
    getOrderedAssemblies(options) {
      // Any others (e.g., "null" for an unknown assembly) after these.
      const order = ["GRCH38", "T2T", "GRCH37"];
      return [
        ...order.filter((assembly) => assembly in options),
        ...Object.keys(options).filter((assembly) => !order.includes(assembly)),
      ];
    },
    getSortedOptions(options) {
      if (!options) return [];
      return [...options].sort((a, b) => {
        if (a.tag && !b.tag) return -1;
        if (!a.tag && b.tag) return 1;
        if (a.description > b.description) return -1;
        if (a.description < b.description) return 1;
        return 0;
      });
    },
    getVisibleOptions(options, assembly_id) {
      const sorted = this.getSortedOptions(
        this.getCurrentOptions(options, assembly_id),
      );
      if (this.expandedAssemblies[assembly_id]) {
        return sorted;
      }
      const tagged = sorted.filter((opt) => opt.tag);
      const untagged = sorted.filter((opt) => !opt.tag);
      const limit = Math.max(2, tagged.length);
      return [...tagged, ...untagged.slice(0, limit - tagged.length)];
    },
    getHiddenCount(options, assembly_id) {
      const total = this.getCurrentOptions(options, assembly_id).length;
      const visible = this.getVisibleOptions(options, assembly_id).length;
      return total - visible;
    },
    convertOptionToTag(option) {
      if (!option.tag || !option.transcript_id) {
        return null;
      }

      return {
        id: option.transcript_id,
        details: option.tag,
      };
    },
  },
};
</script>
