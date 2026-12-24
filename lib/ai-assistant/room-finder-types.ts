export type RoomFinderAssistantLanguage = "el" | "en" | "fr" | "de" | "it" | "es" | "tr";

export type RoomFinderPreference =
  | "ground_floor"
  | "no_stairs"
  | "kitchen"
  | "balcony"
  | "garden"
  | "budget"
  | "family";

export type RoomFinderRoomType = "economy" | "first_floor" | "ground_floor" | "apartment";

export type RoomFinderDestinationKind = "property" | "island" | "other";

export type RoomFinderConversationStep =
  | "destination"
  | "checkin"
  | "checkout"
  | "rooms"
  | "guests"
  | "searching"
  | "selecting"
  | "breakfast"
  | "complete"
  | "unavailable";

export type RoomFinderActionType =
  | "set_stay_destination"
  | "set_stay_dates"
  | "set_room_count"
  | "set_guest_count"
  | "set_room_interest"
  | "set_room_type"
  | "set_preferences"
  | "restart_search"
  | "ask_clarification"
  | "acknowledge_contact"
  | "price_concern"
  | "not_ready"
  | "answer_property_question"
  | "request_live_availability"
  | "browse_rooms"
  | "room_info"
  | "no_change";

export type RoomFinderAction = {
  type: RoomFinderActionType;
  destination?: string;
  destinationKind?: RoomFinderDestinationKind;
  checkin?: string;
  checkout?: string;
  nights?: number;
  roomCount?: number;
  roomNumber?: number;
  /** Only for set_room_type; null when any type is fine again. */
  roomType?: RoomFinderRoomType | null;
  totalGuests?: number;
  guests?: number;
  guestRoom?: number;
  preferences?: RoomFinderPreference[];
  query?: string;
  missingFields?: string[];
  knowledgeIds?: string[];
  answer?: string;
  grounded?: boolean;
};

export type RoomFinderCommand = {
  language: RoomFinderAssistantLanguage;
  replyMode: "execute" | "clarify";
  actions: RoomFinderAction[];
};

export type RoomFinderConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

export type RoomFinderConversationContext = {
  stayDestination?: string;
  destinationKind?: RoomFinderDestinationKind;
  checkin?: string;
  checkout?: string;
  roomCount?: number;
  preferredRoomNumber?: number;
  totalGuests?: number;
  guestGroups?: number[];
  currentRoom?: number;
  currentStep?: RoomFinderConversationStep;
  language?: RoomFinderAssistantLanguage;
  preferences?: RoomFinderPreference[];
  recentMessages?: RoomFinderConversationMessage[];
};
