import styles from "./record-detail.module.css";

import React from "react";
import { Link, useLoaderData, useLocation } from "react-router";
import type { Route } from "./+types/record-detail";
import { ModelTypeToName } from "../types";
import { exportRecord, fetchRecordDetails, mediaUrl } from "../api/tekdbApi";
import Arrow from "../components/arrow";
import ExportLinks from "../components/export-links";

// Load in the browser so the user's session cookie is sent with the request.
export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const type = (
    [
      "places",
      "resources",
      "resourcesactivityevents",
      "media",
      "placesresourceevents",
      "citations",
      "resourceactivitymediaevents",
      "Resourcesactivityevents",
      "people",
    ] as const satisfies readonly Parameters<typeof fetchRecordDetails>[0][]
  ).find((type) => type === params.type);

  if (!type) throw new Response("Record type not found", { status: 404 });
  return fetchRecordDetails(type, params.id);
}

const recordTypeClass: Record<string, string | undefined> = {
  resources: styles.recordTypeResources,
  places: styles.recordTypePlaces,
  citations: styles.recordTypeCitations,
  media: styles.recordTypeMedia,
};

export function HydrateFallback() {
  return <div className="container-fluid">Loading…</div>;
}

const RecordDetailRoute: React.FC = () => {
  const recordDetails = useLoaderData<typeof clientLoader>();
  // Set by the search results table so we can return to the same query.
  const location = useLocation();
  const searchParams =
    (location.state as { searchParams?: string } | null)?.searchParams ?? "";


  return (
    <div className="container-fluid">
      <div className={`row ${styles.fullHeightRow}`}>
        <div className={`col well content-well ${styles.accentBg}`}>
          <div className="container">
            <div className={`row ${styles.contentRow}`}>
              <div className="col col-md-6">
                <Link
                  to={`/search${searchParams}`}
                  className={`${styles.backButton}`}
                >
                  <Arrow direction="left" /> Back to results
                </Link>
              </div>
              <div className={`col col-md-6 ${styles.textRight}`}>
                <ExportLinks
                  csvLink={() => exportRecord({format: "csv", modelType: recordDetails.model, id: recordDetails.id})}
                  xlsxLink={() => exportRecord({format: "xlsx", modelType: recordDetails.model, id: recordDetails.id})}
                />
              </div>
            </div>
            <div className={`row ${styles.contentRow}`}>
              <div className="col well content-well">
                <div className="row">
                  <div
                    className={
                      recordDetails.record.map ||
                      (typeof recordDetails.record.media === "object" &&
                        recordDetails.record.media?.file)
                        ? "col-md-5"
                        : "col"
                    }
                  >
                    <div className="row">
                      <div
                        className={`col ${styles.recordType} ${recordTypeClass[recordDetails.model] ?? ""}`}
                      >
                        {ModelTypeToName[recordDetails.model]}
                      </div>
                    </div>
                    <div className="row">
                      <div className="col">
                        <h2>{recordDetails.record.name}</h2>
                      </div>
                    </div>
                    <div className="row">
                      <div className="col">
                        <div className="well odd-well">
                          {recordDetails.record.data.map((data) => (
                            <div className={styles.recordData} key={data.key}>
                              <strong>{data.key}:</strong>{" "}
                              {data.link ? (
                                <span>
                                  <a
                                    className={styles.relatedLink}
                                    href={data.link}
                                  >
                                    {data.value}
                                  </a>
                                </span>
                              ) : (
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: data.value ?? "None",
                                  }}
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    {recordDetails.record.relationships.length > 0 && (
                      <>
                        <hr />
                        <div className="row">
                          <div
                            className={`well odd-well ${styles.relationshipDiv}`}
                          >
                            {recordDetails.record.relationships.length > 0 && (
                              <h4>Related Materials</h4>
                            )}
                          </div>
                        </div>
                        {recordDetails.record.relationships.map(
                          (relationship) => (
                            <div className="row" key={relationship.key}>
                              <div className="col">
                                <h3 className={styles.relationshipTitle}>
                                  {relationship.key}
                                </h3>
                                <div className="well odd-well">
                                  {relationship.value.map(
                                    (relationshipRecord) => (
                                      <div
                                        className={styles.recordData}
                                        key={relationshipRecord.name}
                                      >
                                        <>
                                          {relationship.key === "Media" &&
                                            relationshipRecord.file?.type ===
                                              "image" && (
                                              <img
                                                className={styles.mediaImage}
                                                src={mediaUrl(
                                                  relationshipRecord.file.file,
                                                )}
                                                alt={relationshipRecord.name}
                                              />
                                            )}
                                          {relationshipRecord.link ? (
                                            <a
                                              className={styles.relatedLink}
                                              href={relationshipRecord.link}
                                            >
                                              {relationshipRecord.name}
                                            </a>
                                          ) : (
                                            relationshipRecord.name
                                          )}
                                          {relationshipRecord.data
                                            ?.description && (
                                            <>
                                              <div
                                                className={styles.sourceExcerpt}
                                                dangerouslySetInnerHTML={{
                                                  __html:
                                                    relationshipRecord.data
                                                      .description,
                                                }}
                                              />
                                              {relationshipRecord.data
                                                .pages && (
                                                <div
                                                  className={
                                                    styles.sourceExcerpt
                                                  }
                                                >
                                                  (
                                                  {
                                                    relationshipRecord.data
                                                      .pages
                                                  }
                                                  )
                                                </div>
                                              )}
                                            </>
                                          )}
                                        </>
                                      </div>
                                    ),
                                  )}
                                </div>
                              </div>
                            </div>
                          ),
                        )}
                      </>
                    )}
                  </div>
                  {typeof recordDetails.record.media === "object" &&
                    recordDetails.record.media?.file && (
                      <div className="col-md-6">
                        {recordDetails.record.media.type === "image" && (
                           <div className="row">
                             <img
                               className={styles.mediaImage}
                               src={mediaUrl(recordDetails.record.media.file)}
                               alt={recordDetails.record.name}
                             />
                           </div>
                         )}

                        {!recordDetails.record.restricted && (
                          <div className="row">
                            <div className="col">
                              <a
                                href={`/api/explore/${recordDetails.model}/${recordDetails.id}/download`}
                                className={`btn ${styles.btnDownload}`}
                              >
                                Download
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                </div>
              </div>
            </div>
            {recordDetails.record?.enteredbyname &&
              recordDetails.record?.modifiedbyname && (
                <div className="row">
                  <div className={`row ${styles.recordEntry}`}>
                    <div className="col">
                      <em>
                        Entered by {recordDetails.record.enteredbyname} on{" "}
                        {recordDetails.record.enteredbydate} | Modified by{" "}
                        {recordDetails.record.modifiedbyname} on{" "}
                        {recordDetails.record.modifiedbydate}
                      </em>
                    </div>
                  </div>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecordDetailRoute;
