<template>
  <div v-if="releaseGroups.length">
    <v-btn
      variant="text"
      size="small"
      color="primary"
      class="text-uppercase px-2 ml-n2"
      :append-icon="show ? 'mdi-chevron-up' : 'mdi-chevron-down'"
      @click="show = !show"
    >
      Previously annotated transcripts ({{ count }})
    </v-btn>
    <template v-if="show">
      <v-sheet
        v-for="olderGroup in releaseGroups"
        :key="olderGroup.key"
        class="mt-4"
      >
        <div class="mb-4">
          <div class="text-body-2 font-weight-medium">
            {{ olderGroup.label }}
          </div>
          <div class="text-body-2 text-medium-emphasis">
            {{ lastAnnotatedText(olderGroup) }}
          </div>
        </div>
        <v-sheet
          v-for="equivalent in olderGroup.types"
          :key="equivalent.type"
          class="ml-4"
        >
          <div class="label-overline">{{ equivalent.type }}</div>
          <v-sheet
            v-for="(option, ind) in equivalent.descriptions"
            :key="option.description"
          >
            <v-hover v-slot="{ isHovering, props }">
              <v-sheet
                v-bind="props"
                :color="isHovering ? 'surface-3' : ''"
                class="pa-2 ma-1"
              >
                <Description
                  :description="option.description"
                  :css_class="'ok-description-link'"
                  :to_name="'Normalizer'"
                  :to_params="{ descriptionRouter: option.description }"
                  :tag="option.tag"
                  :selector="option.reference && option.reference.selector"
                />
                <div
                  v-if="newerVersion(option)"
                  class="text-caption text-medium-emphasis ml-3"
                >
                  Newer version: {{ newerVersion(option) }}
                </div>
                <!-- E.g., also last annotated in GRCh37. -->
                <div
                  v-if="
                    Object.keys(
                      otherLastAnnotationReleases(option, olderGroup.assembly),
                    ).length
                  "
                  class="text-caption text-medium-emphasis ml-3"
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
              </v-sheet>
            </v-hover>
            <v-divider
              v-if="ind != equivalent.descriptions.length - 1"
            ></v-divider>
          </v-sheet>
        </v-sheet>
      </v-sheet>
    </template>
  </div>
</template>

<script>
import Description from "./Description.vue";
import annotationRelease from "../mixins/annotationRelease.js";

function transcriptId(option) {
  // E.g., "NM_003002.3" from "NC_000011.10(NM_003002.3):c.274del" (n. ones have no selector).
  const match = option.description.match(/\(([^()]+)\):/);
  return match ? match[1] : "";
}

/**
 * The transcripts only in older NCBI annotation releases of the reference (e.g., NM_003002.3
 * on NC_000011.10), collapsed and grouped per release, as in the gene suggestions.
 */
export default {
  name: "OlderTranscripts",
  components: {
    Description,
  },
  mixins: [annotationRelease],
  props: {
    // The older and the current ones per type, e.g., [{type: "Coding", descriptions: [...]}].
    options: {
      type: Array,
      required: true,
    },
    current: {
      type: Array,
      required: true,
    },
  },
  data: () => ({
    show: false,
  }),
  computed: {
    count() {
      return this.options.reduce((n, e) => n + e.descriptions.length, 0);
    },
    currentTranscriptIds() {
      return this.current.flatMap((e) => e.descriptions).map(transcriptId);
    },
    releaseGroups() {
      // Per last release (newest first), the coding and the noncoding ones, as given.
      const all = this.options.flatMap((e) => e.descriptions);
      return this.olderGroups(all).map((olderGroup) => ({
        ...olderGroup,
        types: this.options
          .map((e) => ({
            type: e.type,
            descriptions: e.descriptions.filter((d) =>
              olderGroup.options.includes(d),
            ),
          }))
          .filter((e) => e.descriptions.length),
      }));
    },
  },
  methods: {
    newerVersion(option) {
      // E.g., NM_003002.4 for NM_003002.3, from the current ones (not all of them: e.g.,
      // not the input one), so nothing if not found.
      const [accession, version] = transcriptId(option).split(".");
      return this.currentTranscriptIds.find((id) => {
        const [currentAccession, currentVersion] = id.split(".");
        return (
          currentAccession === accession &&
          Number(currentVersion) > Number(version)
        );
      });
    },
  },
};
</script>
