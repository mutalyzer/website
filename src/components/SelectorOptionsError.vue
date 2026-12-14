<template>
  <v-sheet class="pt-10 pr-10 pb-8 pl-10" color="orange-lighten-5">
    <div>
      <p>
        <span v-for="(part, index) in parsedErrorDetails" :key="index"
          ><code v-if="part.type === 'code'">{{ part.text }}</code
          ><template v-else>{{ part.text }}</template></span
        >
      </p>
      <p v-if="error.note" class="mt-4">
        <v-icon size="small" color="warning" class="mr-1">
          mdi-alert-circle
        </v-icon>
        <span v-for="(part, index) in parseInlineCode(error.note)" :key="index"
          ><code v-if="part.type === 'code'">{{ part.text }}</code
          ><template v-else>{{ part.text }}</template></span
        >
      </p>
      <p v-if="usableOptions.length" class="mt-4 font-weight-medium">
        Did you mean one of the following descriptions?
      </p>
      <div v-if="usableOptions.length">
        <v-sheet v-if="currentOptions.length" border class="pa-4 my-4">
          <template v-if="currentReleases(currentOptions).length">
            <div
              v-for="heading in currentReleases(currentOptions)"
              :key="heading.assembly"
              class="mb-2"
            >
              <div class="text-subtitle-1 font-weight-medium">
                {{ heading.label }}
              </div>
              <div
                v-if="heading.releases.length"
                class="text-body-2 text-medium-emphasis"
              >
                {{ releasesText(heading.releases) }}
              </div>
            </div>
          </template>
          <div v-else class="text-subtitle-1 font-weight-medium mb-2">
            On {{ referenceId }}
          </div>
          <template v-for="(option, ind) in currentOptions" :key="ind">
            <Description
              :description="option.description"
              css_class="other-description-link"
              :to_name="'Normalizer'"
              :to_params="{ descriptionRouter: option.description }"
            />
            <!-- E.g., still in GRCh38, but not in GRCh37. -->
            <div
              v-if="option.last_annotation_release"
              class="text-caption text-medium-emphasis ml-3 mb-2"
            >
              <v-icon size="x-small" class="mr-1">mdi-history</v-icon
              >{{
                lastAnnotationReleaseText(
                  option.last_annotation_release,
                  option.annotation_releases,
                  true,
                )
              }}
            </div>
          </template>
        </v-sheet>
        <div v-if="olderOptions.length">
          <v-btn
            variant="text"
            size="small"
            color="primary"
            class="text-uppercase px-0"
            :append-icon="showOlder ? 'mdi-chevron-up' : 'mdi-chevron-down'"
            @click="showOlder = !showOlder"
          >
            Previously annotated transcripts ({{ olderOptions.length }})
          </v-btn>
          <template v-if="showOlder">
            <v-sheet
              v-for="olderGroup in olderGroups(olderOptions)"
              :key="olderGroup.key"
              border
              class="pa-4 my-4"
            >
              <div class="mb-2">
                <div class="text-subtitle-1 font-weight-medium">
                  {{ olderGroup.label }}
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
  name: "SelectorOptionsError",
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
      showOlder: false,
    };
  },
  computed: {
    referenceId() {
      // Not from the description, which may have an inserted part.
      return this.error.options[0].reference_id;
    },
    currentOptions() {
      return this.usableOptions.filter((o) => !this.isOlder(o));
    },
    olderOptions() {
      return this.usableOptions.filter((o) => this.isOlder(o));
    },
    usableOptions() {
      // Not those partial on the reference: they are only mentioned below.
      return this.getSortedOptions(this.error.options).filter(
        (o) => !o.partial,
      );
    },
    partialOptions() {
      return this.getSortedOptions(this.error.options).filter((o) => o.partial);
    },
    parsedErrorDetails() {
      // Without the note, which is shown on its own.
      const details = this.error.note
        ? this.error.details.replace(` ${this.error.note}`, "")
        : this.error.details;
      return this.parseInlineCode(details);
    },
  },
  methods: {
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
    parseInlineCode(text) {
      if (!text) return [];

      const tokens = [];
      const regex = /`([^`]+)`/g;
      let lastIndex = 0;
      let match;

      while ((match = regex.exec(text)) !== null) {
        // text before code
        if (match.index > lastIndex) {
          tokens.push({
            type: "text",
            text: text.slice(lastIndex, match.index),
          });
        }

        // code token
        tokens.push({
          type: "code",
          text: match[1],
        });

        lastIndex = regex.lastIndex;
      }

      // remaining text
      if (lastIndex < text.length) {
        tokens.push({
          type: "text",
          text: text.slice(lastIndex),
        });
      }

      return tokens;
    },
  },
};
</script>
