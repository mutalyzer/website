<template>
  <div>
    <div
      v-for="(assembly_i, index) in assemblies"
      :key="assembly_i"
      :class="index > 0 ? 'mt-5' : ''"
    >
      <v-divider v-if="index > 0" class="mb-4"></v-divider>
      <span class="text-uppercase">{{ assemblyNames[assembly_i] }}</span>
      <v-progress-linear
        v-if="progress[assembly_i]"
        indeterminate
        class="my-5"
      ></v-progress-linear>
      <v-expansion-panels
        v-if="
          responses &&
          responses[assembly_i] &&
          responses[assembly_i].mapped_description
        "
        multiple
        flat
        rounded="0"
      >
        <v-expansion-panel
          v-if="responses[assembly_i].ref_seq_differences"
          style="background: rgb(var(--v-theme-info-2)); border-radius: 0"
        >
          <v-expansion-panel-title
            class="text-uppercase text-blue"
            style="background: rgb(var(--v-theme-info-2)); min-height: 0; padding: 4px 16px"
            expand-icon="mdi-alert-circle"
            collapse-icon="mdi-alert-circle"
          >
            There are differences between the mapped sequences
          </v-expansion-panel-title>
          <v-expansion-panel-text style="background: rgb(var(--v-theme-info-1))">
            <span class="text-uppercase text-grey">Reference Sequences Description</span>
            <Description
              v-if="responses[assembly_i].reference_sequences_description"
              :description="
                responses[assembly_i].reference_sequences_description
              "
              :css_class="'ok-description-link'"
              :to_name="'Normalizer'"
              :to_params="{
                descriptionRouter:
                  responses[assembly_i].reference_sequences_description,
              }"
              :tag="responses[assembly_i].tag"
            />
            <span class="text-uppercase text-grey">Unfiltered Mapped Description</span>
            <Description
              v-if="responses[assembly_i].unfiltered_mapped_description"
              :description="responses[assembly_i].unfiltered_mapped_description"
              :css_class="'ok-description-link'"
              :to_name="'Normalizer'"
              :to_params="{
                descriptionRouter:
                  responses[assembly_i].unfiltered_mapped_description,
              }"
              :tag="responses[assembly_i].tag"
            />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
      <Description
        v-if="
          responses &&
          responses[assembly_i] &&
          responses[assembly_i].mapped_description
        "
        :description="responses[assembly_i].mapped_description"
        :css_class="'ok-description-link'"
        :to_name="'Normalizer'"
        :to_params="{
          descriptionRouter: responses[assembly_i].mapped_description,
        }"
        :tag="responses[assembly_i].tag"
      />
      <Description
        v-if="
          responses &&
          responses[assembly_i] &&
          responses[assembly_i].genomic_description
        "
        :description="responses[assembly_i].genomic_description"
        :css_class="'ok-description-link'"
        :to_name="'Normalizer'"
        :to_params="{
          descriptionRouter: responses[assembly_i].genomic_description,
        }"
      />
      <v-expansion-panels
        v-if="errors[assembly_i] && errors[assembly_i].errors"
        multiple
        flat
        rounded="0"
      >
        <v-expansion-panel>
          <v-expansion-panel-title
            class="text-uppercase text-error"
            expand-icon="mdi-alert-circle"
            collapse-icon="mdi-alert-circle"
          >
            Unsuccessful mapping
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <v-alert
              v-for="(error, index_errors) in errors[assembly_i].errors"
              :key="index_errors"
              color="error"
              variant="tonal"
              rounded="0"
              border="start"
              class="mt-5"
            >
              <div>
                {{ getMessage(error) }}
              </div>
            </v-alert>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
      <v-alert
        v-if="connectionErrors[assembly_i]"
        prominent
        type="error"
        rounded="0"
        elevation="2"
        icon="mdi-network-off-outline"
        color="grey-darken-4"
      >
        <v-row align="center">
          <v-col class="grow">
            {{ connectionErrors[assembly_i].details }}
          </v-col>
        </v-row>
      </v-alert>
    </div>
    <v-divider v-if="showT2TButton" class="mt-5 mb-4"></v-divider>
    <v-btn
      v-if="showT2TButton"
      variant="text"
      size="small"
      color="primary"
      class="text-uppercase"
      @click="enableT2T"
    >
      Include T2T-CHM13
      <v-icon end size="small">mdi-chevron-down</v-icon>
    </v-btn>
  </div>
</template>

<script>
import MutalyzerService from "../services/MutalyzerService.js";
import Description from "./Description.vue";

export default {
  name: "ChromosomalDescriptions",
  components: {
    Description,
  },
  props: {
    description: {
      type: [String, null],
      default: null,
    },
  },
  data() {
    return {
      progress: {},
      responses: {},
      errors: {},
      connectionErrors: {},
      defaultAssemblies: ["GRCH38", "GRCH37"],
      enabledAssemblies: ["GRCH38", "GRCH37"],
      assemblyNames: {
        GRCH38: "Genome Assembly GRCh38 (hg38)",
        T2T: "Genome Assembly T2T-CHM13",
        GRCH37: "Genome Assembly GRCh37 (hg19)",
      },
    };
  },
  computed: {
    assemblies() {
      const order = ["GRCH38", "GRCH37", "T2T"];
      return order.filter((a) => this.enabledAssemblies.includes(a));
    },
    showT2TButton() {
      return !this.enabledAssemblies.includes("T2T");
    },
  },
  created: function () {
    this.defaultAssemblies.forEach((assembly) => {
      this.map(assembly);
    });
  },
  methods: {
    async map(assembly) {
      if (!this.description) return;

      this.progress = { ...this.progress, [assembly]: true };
      this.responses = { ...this.responses, [assembly]: null };
      this.errors = { ...this.errors, [assembly]: null };
      this.connectionErrors = { ...this.connectionErrors, [assembly]: null };

      try {
        const response = await MutalyzerService.map({
          description: this.description,
          reference_id: assembly,
          filter_out: true,
        });

        if (response.data) {
          this.responses = {
            ...this.responses,
            [assembly]: response.data,
          };
        }
      } catch (error) {
        this.handleError(error, assembly);
      } finally {
        this.progress = {
          ...this.progress,
          [assembly]: false,
        };
      }
    },
    enableT2T() {
      this.enabledAssemblies = [...this.enabledAssemblies, "T2T"];
      this.map("T2T");
    },
    handleError: function (error, assembly) {
      this.responses = {
        ...this.responses,
        [assembly]: false,
      };
      if (error.response) {
        if (
          error.response.status === 422 &&
          error.response.data &&
          error.response.data.custom
        ) {
          this.errors = {
            ...this.errors,
            [assembly]: error.response.data.custom,
          };
        } else if (error.response.status === 504) {
          this.connectionErrors = {
            ...this.connectionErrors,
            [assembly]: {
              details:
                "Operation Timeout: This normalization appears too resource-intensive for the server. We recommend using a local installation.",
            },
          };
        } else {
          this.connectionErrors = {
            ...this.connectionErrors,
            [assembly]: {
              details:
                "Internal Server Error: An unexpected error occurred. Please contact us if you think that the description should be processed.",
            },
          };
        }
      } else if (error.request) {
        this.connectionErrors = {
          ...this.connectionErrors,
          [assembly]: {
            details:
              "Internal Server Error: An unexpected error occurred. Please contact us if you think that the description should be processed.",
          },
        };
      } else {
        this.connectionErrors = {
          ...this.connectionErrors,
          [assembly]: {
            details:
              "Internal Server Error: An unexpected error occurred. Please contact us if you think that the description should be processed.",
          },
        };
      }
    },
    getMessage: function (message) {
      if (message.details) {
        if (message.options) {
          return (
            message.details +
            " Choose from: " +
            message.options.join(", ") +
            "."
          );
        }
        return message.details;
      }
      return message;
    },
  },
};
</script>

<style scoped src="../assets/main.css"></style>

