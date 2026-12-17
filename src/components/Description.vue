<template>
  <div>
    <v-row align="center" dense>
      <v-col v-if="tooltip && to_name" class="grow">
        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <router-link
              v-if="to_name"
              :class="css_class"
              :to="{
                name: to_name,
                params: to_params,
                query: to_query,
              }"
            >
              <div :class="css_class" v-bind="props">
                {{ description }}
              </div>
            </router-link>
            <div v-else :class="css_class" v-bind="props">
              {{ description }}
            </div>
          </template>
          <span>{{ tooltip }}</span>
        </v-tooltip>
      </v-col>
      <v-col v-else class="grow">
        <router-link
          v-if="to_name"
          :class="css_class"
          :to="{
            name: to_name,
            params: to_params,
            query: to_query,
          }"
          >{{ description }}</router-link
        >
        <div v-else :class="css_class">
          {{ description }}
        </div>
      </v-col>
      <v-col v-if="tag" cols="auto">
        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-chip
              v-bind="props"
              :color="tagStyles.color"
              variant="outlined"
              label
              size="small"
              style="cursor: default"
            >
              {{ tag.details }}
            </v-chip>
          </template>
          <span>{{ tagTooltip }}</span>
        </v-tooltip>
      </v-col>
      <v-col v-if="selector && selector.id && !mapping_checked" cols="auto">
        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn
              color="primary"
              variant="outlined"
              size="small"
              :loading="loading"
              v-bind="props"
              @click="map()"
            >
              Map
            </v-btn>
          </template>
          <span> Map this description to {{ selector.id }}. </span>
        </v-tooltip>
      </v-col>
      <v-col cols="auto">
        <v-tooltip location="bottom">
          <template #activator="{ props }">
            <v-btn v-bind="props" icon variant="plain" density="comfortable" @click="copyToClipboard(description)">
              <v-icon>mdi-content-copy</v-icon>
            </v-btn>
          </template>
          <span>Copy</span>
        </v-tooltip>
      </v-col>
    </v-row>
    <v-row v-if="mapped_description" dense>
      <v-col class="pt-0">
        <v-card rounded="0" elevation="0" color="surface-1" class="pt-2">
          <!-- Padded as the description links (ok-description-link). -->
          <div class="text-caption text-grey" style="padding: 0 10px">
            Mapped description to {{ selector.id }}
          </div>
          <v-card-text class="pa-0">
            <v-row align="center" no-gutters>
              <v-col>
                <div :class="css_class">
                  {{ mapped_description }}
                </div>
              </v-col>
              <v-col cols="auto">
                <v-tooltip location="bottom">
                  <template #activator="{ props }">
                    <v-btn
                      v-bind="props"
                      icon
                      variant="plain"
                      density="comfortable"
                      @click="copyToClipboard(mapped_description)"
                    >
                      <v-icon>mdi-content-copy</v-icon>
                    </v-btn>
                  </template>
                  <span>Copy</span>
                </v-tooltip>
              </v-col>
            </v-row>
            <v-expansion-panels
              v-if="mapped_response && mapped_response.ref_seq_differences"
              class="my-2"
              flat
              rounded="0"
            >
              <v-expansion-panel>
                <v-expansion-panel-title
                  class="text-uppercase text-blue"
                  style="background: rgb(var(--v-theme-info-1))"
                  disable-icon-rotate
                >
                  There are differences between the mapped sequences
                  <template #actions>
                    <v-icon color="info"> mdi-alert-circle </v-icon>
                  </template>
                </v-expansion-panel-title>
                <v-expansion-panel-text style="background: rgb(var(--v-theme-info-1))">
                  <span class="text-uppercase text-grey"
                    >Reference Sequences Description</span
                  >
                  <Description
                    v-if="mapped_response.reference_sequences_description"
                    :description="
                      mapped_response.reference_sequences_description
                    "
                    :css_class="'ok-description-link'"
                    :to_name="'Normalizer'"
                    :to_params="{
                      descriptionRouter:
                        mapped_response.reference_sequences_description,
                    }"
                  />
                  <span class="text-uppercase text-grey"
                    >Unfiltered Mapped Description</span
                  >
                  <Description
                    v-if="mapped_response.unfiltered_mapped_description"
                    :description="mapped_response.unfiltered_mapped_description"
                    :css_class="'ok-description-link'"
                    :to_name="'Normalizer'"
                    :to_params="{
                      descriptionRouter:
                        mapped_response.unfiltered_mapped_description,
                    }"
                  />
                </v-expansion-panel-text>
              </v-expansion-panel>
            </v-expansion-panels>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <v-row v-if="mapping_errors">
      <v-col>
        <div class="text-grey ml-2">
          Mapping description to {{ selector.id }} was unsuccessful.
        </div>
      </v-col>
    </v-row>
    <v-row v-if="mapping_errors">
      <v-col class="pl-4 pr-4">
        <v-alert
          v-for="(error, index) in mapping_errors.errors"
          :key="index"
          color="error"
          variant="tonal"
          rounded="0"
          border="start"
          density="compact"
        >
          <div>
            {{ getMessage(error) }}
          </div>
        </v-alert>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import MutalyzerService from "../services/MutalyzerService.js";

export default {
  name: "Description",
  props: {
    description: null,
    css_class: null,
    tooltip: null,
    to_name: null,
    to_params: null,
    to_query: null,
    tag: null,
    selector: null,
  },
  data: () => ({
    mapped_response: null,
    mapped_description: null,
    mapping_errors: null,
    mapping_checked: false,
    loading: null,
  }),
  computed: {
    tagStyles() {
      if (this.css_class === "ok-description-link") {
        return { color: "tag" };
      } else if (this.css_class === "other-description-link") {
        return { color: "link" };
      }
      return { color: "white" };
    },

    tagTooltip() {
      if (!this.tag || !this.tag.details) {
        return "";
      }
      const tagDetails = this.tag.details.toLowerCase();
      if (tagDetails.includes("mane")) {
        return `${this.tag.id} is a ${this.tag.details} representative transcript as part of the MANE project.`;
      } else if (tagDetails.includes("refseq select")) {
        return `${this.tag.id} is a ${this.tag.details} transcript.`;
      }
      return `${this.tag.id} - ${this.tag.details}`;
    },
  },
  methods: {
    copyToClipboard(text) {
      navigator.clipboard.writeText(text);
    },
    map: function () {
      if (this.description && this.selector && this.selector.id) {
        this.mapping_errors = null;
        this.loading = true;
        this.mapped_description = null;
        this.mapped_reponse = null;

        MutalyzerService.map(this.getMapParams())
          .then((response) => {
            if (response.data) {
              this.loading = false;
              this.mapping_checked = true;
              this.mapped_response = response.data;
              this.mapped_description = response.data.mapped_description;
            }
          })
          .catch((error) => {
            this.loading = false;
            this.mapping_checked = true;
            if (error.response) {
              if (
                error.response.status == 422 &&
                error.response.data &&
                error.response.data.custom
              ) {
                this.mapping_errors = error.response.data.custom;
              } else {
                this.mapping_errors = {
                  details: "Some response error occured.",
                };
              }
            } else if (error.request) {
              this.mapping_errors = {
                details: "Some connection or server error occured.",
              };
            } else {
              this.mapping_errors = { details: "Some error occured." };
            }
          });
      }
    },
    getMapParams: function () {
      let params = {
        description: this.description,
        reference_id: this.selector.id,
      };
      params.selector_id = this.selector.id;
      params.slice_to = "transcript";
      params.filter_out = true;
      return params;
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
