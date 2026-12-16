import "./record-detail.css";

import { useLoaderData } from "react-router";
import type { Route } from "./+types/record-detail";
import { fetchRecordDetails } from "../api/tekdbApi";

// Load in the browser so the user's session cookie is sent with the request.
export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return fetchRecordDetails(params.type, params.id);
}

export function HydrateFallback() {
  return <div className="container-fluid">Loading…</div>;
}

const RecordDetailRoute: React.FC = () => {
  const recordDetails = useLoaderData<typeof clientLoader>();
    console.log("recordDetails", recordDetails);
  return (
    <div className="container-fluid">
      <div className="row content-row">
        <h1>Record detail page</h1>
      </div>
    </div>
  );
};

export default RecordDetailRoute;
