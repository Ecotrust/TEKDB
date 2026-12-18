import { usePageContentAndSiteInfo } from "../api/pageContent";

const HelpPage = () => {
  const { pageContent } = usePageContentAndSiteInfo();
  return (
    <div className="container">
      <div className="row content-row">
        <div
          className="col well content-well"
          dangerouslySetInnerHTML={{ __html: pageContent.pageContent || "" }}
        />
      </div>
    </div>
  );
};

export default HelpPage;
