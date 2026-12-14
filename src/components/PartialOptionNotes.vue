<template>
  <div>
    <div
      v-for="note in notes.filter((n) => n.option.non_partial_description)"
      :key="note.key"
    >
      <p class="mt-4">
        <v-icon size="small" color="warning" class="mr-1">
          mdi-alert-circle
        </v-icon>
        <code>{{ note.option.transcript_id }}</code> is partial on
        <ReferenceList :ids="note.referenceIds" /> in the NCBI annotation, but
        not on <code>{{ note.option.non_partial_reference.id }}</code><template
          v-if="referenceHeading(note.option.non_partial_reference)"
        >
          ({{ referenceHeading(note.option.non_partial_reference) }})</template
        >:
      </p>
      <v-sheet border class="pa-4 my-4">
        <Description
          :description="note.option.non_partial_description"
          css_class="other-description-link"
          :to_name="'Normalizer'"
          :to_params="{
            descriptionRouter: note.option.non_partial_description,
          }"
        />
        <div
          v-if="note.option.non_partial_reference.last_annotation_release"
          class="text-caption text-medium-emphasis ml-3 mb-2"
        >
          <v-icon size="x-small" class="mr-1">mdi-history</v-icon
          >{{
            lastAnnotationReleaseText(
              note.option.non_partial_reference.last_annotation_release,
              note.option.non_partial_reference.annotation_releases,
            )
          }}
        </div>
      </v-sheet>
    </div>
    <p
      v-for="note in notes.filter((n) => !n.option.non_partial_description)"
      :key="note.key"
      class="mt-4"
    >
      <v-icon size="small" color="warning" class="mr-1">
        mdi-alert-circle
      </v-icon>
      <code>{{ note.option.transcript_id }}</code> is partial on
      <ReferenceList :ids="note.referenceIds" /> in the NCBI annotation, and no
      reference sequence was found on which it is not partial, so it is not
      suggested.
    </p>
  </div>
</template>

<script>
import { h } from "vue";
import Description from "./Description.vue";
import annotationRelease from "../mixins/annotationRelease.js";

// E.g., "NC_000017.11, NC_000017.10 and NW_003315951.1", as code.
const ReferenceList = (props) =>
  props.ids.flatMap((id, index) => [
    index === 0 ? "" : index === props.ids.length - 1 ? " and " : ", ",
    h("code", id),
  ]);
ReferenceList.props = ["ids"];

/**
 * The transcript options partial on their reference (e.g., NM_182705.3 on NC_000017.11):
 * the description on their best non-partial reference, if any, else only a note. One note per
 * transcript and non-partial description, for all the references it is partial on.
 */
export default {
  name: "PartialOptionNotes",
  components: {
    Description,
    ReferenceList,
  },
  mixins: [annotationRelease],
  props: {
    options: {
      type: Array,
      required: true,
    },
  },
  computed: {
    notes() {
      const notes = {};
      this.options.forEach((option) => {
        const key = `${option.transcript_id} ${option.non_partial_description}`;
        notes[key] = notes[key] || { key, option, referenceIds: [] };
        // Not from the description, which may have an inserted part.
        const referenceId = option.reference_id || option.chromosome_id;
        if (!notes[key].referenceIds.includes(referenceId)) {
          notes[key].referenceIds.push(referenceId);
        }
      });
      return Object.values(notes);
    },
  },
};
</script>
