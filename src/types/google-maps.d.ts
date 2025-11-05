declare module "@vis.gl/react-google-maps" {
  import { ReactNode } from "react";

  export interface APIProviderProps {
    apiKey: string;
    children: ReactNode;
  }

  export interface MapProps {
    defaultZoom?: number;
    defaultCenter?: { lat: number; lng: number };
    gestureHandling?: string;
    disableDefaultUI?: boolean;
    onClick?: (e: any) => void;
    children?: ReactNode;
  }

  export interface MarkerProps {
    position: { lat: number; lng: number };
    icon?: {
      url: string;
    };
  }

  export function APIProvider(props: APIProviderProps): JSX.Element;
  export function Map(props: MapProps): JSX.Element;
  export function Marker(props: MarkerProps): JSX.Element;
}
