// VisionScript AI — Database types.
//
// Hand-written to mirror `supabase/migrations/0001_initial_schema.sql`. Shaped
// like the output of `supabase gen types typescript` so it can be swapped for
// generated types later without changing call sites. JSONB columns are typed as
// `Json`; refine them with the prompt-output schemas when those land.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// Enum-like string unions (mirror the CHECK constraints in the migration).
export type Plan = "free" | "creator" | "agency";
export type UserRole = "user" | "admin";
export type ProjectStatus = "draft" | "in_progress" | "completed" | "archived";
export type VideoType =
  | "explainer"
  | "tutorial"
  | "promo"
  | "advertisement"
  | "social"
  | "vlog"
  | "product_demo"
  | "educational"
  | "other";
export type ProjectPlatform =
  | "youtube"
  | "youtube_shorts"
  | "tiktok"
  | "instagram"
  | "facebook"
  | "linkedin"
  | "twitter"
  | "other";
export type PipelineStage =
  | "idea"
  | "video_plan"
  | "script"
  | "storyboard"
  | "image_prompts"
  | "audio_script"
  | "video_prompt";
export type GenerationStatus =
  | "pending"
  | "generating"
  | "completed"
  | "approved"
  | "failed";
export type ArtifactStatus = "draft" | "approved";
export type ExportFormat = "json" | "markdown" | "zip" | "pdf" | "docx";
export type ExportStatus = "pending" | "processing" | "completed" | "failed";
export type UsageAction = "generation" | "regeneration" | "export" | "other";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Relationships: [];
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          avatar_url: string | null;
          plan: Plan;
          role: UserRole;
          monthly_generation_limit: number;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
          plan?: Plan;
          role?: UserRole;
          monthly_generation_limit?: number;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
          plan?: Plan;
          role?: UserRole;
          monthly_generation_limit?: number;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      brand_kits: {
        Relationships: [];
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          logo_url: string | null;
          colors: Json;
          fonts: Json;
          tone_guidelines: string | null;
          settings: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          logo_url?: string | null;
          colors?: Json;
          fonts?: Json;
          tone_guidelines?: string | null;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string | null;
          logo_url?: string | null;
          colors?: Json;
          fonts?: Json;
          tone_guidelines?: string | null;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Relationships: [];
        Row: {
          id: string;
          user_id: string;
          brand_kit_id: string | null;
          title: string;
          idea: string | null;
          topic: string | null;
          video_type: VideoType | null;
          platform: ProjectPlatform | null;
          duration: string | null;
          language: string | null;
          audience: string | null;
          tone: string | null;
          style: string | null;
          special_instructions: string | null;
          status: ProjectStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          brand_kit_id?: string | null;
          title: string;
          idea?: string | null;
          topic?: string | null;
          video_type?: VideoType | null;
          platform?: ProjectPlatform | null;
          duration?: string | null;
          language?: string | null;
          audience?: string | null;
          tone?: string | null;
          style?: string | null;
          special_instructions?: string | null;
          status?: ProjectStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          brand_kit_id?: string | null;
          title?: string;
          idea?: string | null;
          topic?: string | null;
          video_type?: VideoType | null;
          platform?: ProjectPlatform | null;
          duration?: string | null;
          language?: string | null;
          audience?: string | null;
          tone?: string | null;
          style?: string | null;
          special_instructions?: string | null;
          status?: ProjectStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      generations: {
        Relationships: [];
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          stage: PipelineStage;
          version: number;
          status: GenerationStatus;
          model: string | null;
          prompt_version: string | null;
          input: Json;
          output: Json | null;
          error: string | null;
          tokens_used: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          stage: PipelineStage;
          version?: number;
          status?: GenerationStatus;
          model?: string | null;
          prompt_version?: string | null;
          input?: Json;
          output?: Json | null;
          error?: string | null;
          tokens_used?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          stage?: PipelineStage;
          version?: number;
          status?: GenerationStatus;
          model?: string | null;
          prompt_version?: string | null;
          input?: Json;
          output?: Json | null;
          error?: string | null;
          tokens_used?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      storyboards: {
        Relationships: [];
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          generation_id: string | null;
          title: string | null;
          shots: Json;
          status: ArtifactStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          generation_id?: string | null;
          title?: string | null;
          shots?: Json;
          status?: ArtifactStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          generation_id?: string | null;
          title?: string | null;
          shots?: Json;
          status?: ArtifactStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      image_prompts: {
        Relationships: [];
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          generation_id: string | null;
          storyboard_id: string | null;
          shot_index: number;
          prompt: string;
          negative_prompt: string | null;
          parameters: Json;
          output: Json | null;
          status: ArtifactStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          generation_id?: string | null;
          storyboard_id?: string | null;
          shot_index?: number;
          prompt: string;
          negative_prompt?: string | null;
          parameters?: Json;
          output?: Json | null;
          status?: ArtifactStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          generation_id?: string | null;
          storyboard_id?: string | null;
          shot_index?: number;
          prompt?: string;
          negative_prompt?: string | null;
          parameters?: Json;
          output?: Json | null;
          status?: ArtifactStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      audio_scripts: {
        Relationships: [];
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          generation_id: string | null;
          title: string | null;
          content: Json;
          status: ArtifactStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          generation_id?: string | null;
          title?: string | null;
          content?: Json;
          status?: ArtifactStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          generation_id?: string | null;
          title?: string | null;
          content?: Json;
          status?: ArtifactStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      video_prompts: {
        Relationships: [];
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          generation_id: string | null;
          storyboard_id: string | null;
          shot_index: number;
          prompt: string;
          parameters: Json;
          output: Json | null;
          status: ArtifactStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          generation_id?: string | null;
          storyboard_id?: string | null;
          shot_index?: number;
          prompt: string;
          parameters?: Json;
          output?: Json | null;
          status?: ArtifactStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          generation_id?: string | null;
          storyboard_id?: string | null;
          shot_index?: number;
          prompt?: string;
          parameters?: Json;
          output?: Json | null;
          status?: ArtifactStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      exports: {
        Relationships: [];
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          format: ExportFormat;
          status: ExportStatus;
          file_path: string | null;
          file_url: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          format?: ExportFormat;
          status?: ExportStatus;
          file_path?: string | null;
          file_url?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          format?: ExportFormat;
          status?: ExportStatus;
          file_path?: string | null;
          file_url?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      usage_logs: {
        Relationships: [];
        Row: {
          id: string;
          user_id: string;
          project_id: string | null;
          generation_id: string | null;
          action: UsageAction;
          stage: string | null;
          model: string | null;
          tokens_used: number;
          credits_used: number;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id?: string | null;
          generation_id?: string | null;
          action: UsageAction;
          stage?: string | null;
          model?: string | null;
          tokens_used?: number;
          credits_used?: number;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          project_id?: string | null;
          generation_id?: string | null;
          action?: UsageAction;
          stage?: string | null;
          model?: string | null;
          tokens_used?: number;
          credits_used?: number;
          metadata?: Json;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

// --- Convenience aliases ----------------------------------------------------

type PublicTables = Database["public"]["Tables"];

export type Tables<T extends keyof PublicTables> = PublicTables[T]["Row"];
export type TablesInsert<T extends keyof PublicTables> = PublicTables[T]["Insert"];
export type TablesUpdate<T extends keyof PublicTables> = PublicTables[T]["Update"];

export type Profile = Tables<"profiles">;
export type BrandKit = Tables<"brand_kits">;
export type Project = Tables<"projects">;
export type Generation = Tables<"generations">;
export type Storyboard = Tables<"storyboards">;
export type ImagePrompt = Tables<"image_prompts">;
export type AudioScript = Tables<"audio_scripts">;
export type VideoPrompt = Tables<"video_prompts">;
export type Export = Tables<"exports">;
export type UsageLog = Tables<"usage_logs">;
