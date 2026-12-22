import { usePageContentAndSiteInfo } from "../api/pageContent";

const AboutPage = () => {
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

export default AboutPage;
