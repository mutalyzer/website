<template>
  <v-sheet class="pt-5 pr-10 pb-8 pl-10" color="orange-lighten-5">
    <div>
      <p>
        Reference
        <code>{{ error.chromosome }}</code>
        has been identified as a chromosome name, which does not specify an
        organism and one of its assemblies.
      </p>
      <p class="mt-4 font-weight-medium">
        Did you mean one of the following descriptions?
      </p>
      <div>
        <v-sheet
          v-for="assembly_id in getOrderedAssemblies(error.options)"
          :key="assembly_id"
          border
          class="pa-4 my-4"
        >
          <div class="text-subtitle-1 font-weight-medium mb-2">
            {{ getAssemblyHeading(error.options[assembly_id], assembly_id) }}
          </div>
          <Description
            v-for="(option, ind) in error.options[assembly_id]"
            :key="ind"
            :description="option.description"
            css_class="other-description-link"
            :to_name="'Normalizer'"
            :to_params="{ descriptionRouter: option.description }"
          />
        </v-sheet>
      </div>
    </div>
  </v-sheet>
</template>

<script>
import Description from "./Description.vue";

export default {
  name: "ChromosomeAsReferenceIdError",
  components: {
    Description,
  },
  props: {
    error: {
      type: Object,
      required: true,
    },
  },
  methods: {
    getAssemblyHeading(options, assembly_id) {
      // E.g., "Homo sapiens (human): GRCH38".
      const organism = options && options.length && options[0].organism;
      return organism ? `${organism}: ${assembly_id}` : assembly_id;
    },
    getOrderedAssemblies(options) {
      const order = ["GRCH38", "T2T", "GRCH37"];
      return order.filter((assembly) => assembly in options);
    },
  },
};
</script>
