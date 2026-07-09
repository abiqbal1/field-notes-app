export type GridMarker = {
  x: number;
  y: number;
  note: string;
};

export type GPRSurvey = {
  id: string;
  projectName: string;
  siteLocation: string;
  surveyDate: string;
  gridNumber: string;
  gridSizeX: string;
  gridSizeY: string;
  weather: string;
  spacing: string;
  crewMembers: string[] | string;
  overallStartTime: string;
  yStartTime: string;
  yEndTime: string;
  xStartTime: string;
  xEndTime: string;
  overallEndTime: string;
  fieldNotes: string;
  status?: string;
  latitude?: string;
  longitude?: string;
  photos?: string[];
  gridMarkers?: GridMarker[];
  createdAt?: string;
  updatedAt?: string;
};