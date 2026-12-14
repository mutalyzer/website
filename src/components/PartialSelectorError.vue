<template>
  <v-sheet class="pt-5 pr-10 pb-8 pl-10" color="red-lighten-5">
    <div>
      <p>
        The transcript <code>{{ error.selector_id }}</code> is partial on
        <code>{{ error.reference_id }}</code> in the NCBI annotation, so the
        description cannot be interpreted on it.
      </p>

      <p class="mt-4 font-weight-medium">
        {{
          error.non_partial_references.length === 1
            ? "It is not partial on the following reference sequence, on which the description can be interpreted:"
            : "It is not partial on the following reference sequences, on which the description can be interpreted:"
        }}
      </p>

      <div>
        <v-sheet
          v-for="(reference, ind) in error.non_partial_references"
          :key="reference.id"
          border
          class="pa-4 my-4"
        >
          <div class="text-subtitle-1 font-weight-medium mb-2">
            {{ referenceHeading(reference) || reference.id }}
          </div>
          <div
            v-if="reference.last_annotation_release"
            class="text-caption text-medium-emphasis ml-3 mb-2"
          >
            <v-icon size="x-small" class="mr-1">mdi-history</v-icon
            >{{
              lastAnnotationReleaseText(
                reference.last_annotation_release,
                reference.annotation_releases,
              )
            }}
          </div>

          <div class="mb-3">
            <Description
              :description="error.options[ind]"
              css_class="other-description-link"
              :to_name="'Normalizer'"
              :to_params="{ descriptionRouter: error.options[ind] }"
              :tag="
                reference.tag
                  ? { id: error.selector_id, details: reference.tag }
                  : null
              "
            />
          </div>

          <v-divider class="my-3"></v-divider>

          <div class="text-body-2">
            <!-- From the NCBI annotation only, not checked by Mutalyzer. -->
            <template v-if="reference.differences">
              <v-icon size="small" color="warning" class="mr-1">
                mdi-alert-circle
              </v-icon>
              The NCBI annotation of <code>{{ error.selector_id }}</code> on
              <code>{{ reference.id }}</code> notes differences<template
                v-if="reference.differences !== 'differences'"
                >: "{{ reference.differences }}"</template
              >.
            </template>
            <template v-else>
              <v-icon size="small" class="mr-1">
                mdi-information-outline
              </v-icon>
              The NCBI annotation of <code>{{ error.selector_id }}</code> on
              <code>{{ reference.id }}</code> includes no note about
              differences.
            </template>
          </div>
        </v-sheet>
      </div>

      <p class="mt-4 text-body-2">
        <v-icon size="small" color="warning" class="mr-1">
          mdi-alert-circle
        </v-icon>
        Note that these may not be the reference sequences you intended, e.g.,
        the one your data was aligned to, which is likely
        <code>{{ error.reference_id }}</code>.
      </p>
    </div>
  </v-sheet>
</template>

<script>
import Description from "./Description.vue";
import annotationRelease from "../mixins/annotationRelease.js";

export default {
  name: "PartialSelectorError",
  components: {
    Description,
  },
  mixins: [annotationRelease],
  props: {
    error: {
      type: Object,
      required: true,
    },
  },
};
</script>
