// Hero text for every department panel page, keyed by route (/Departments/<KEY>).
// TODO: replace placeholder years and verify department emails.
const DEPARTMENT_INFO = {
  CSE: { title: "Department of Computer Science and Engineering", since: "B.Tech CSE Since 2002", email: "cse@imsec.ac.in" },
  CS: { title: "Department of Computer Science", since: "B.Tech CS Since 2010", email: "cs@imsec.ac.in" },
  "CSE-AIML": { title: "Department of CSE (Artificial Intelligence & Machine Learning)", since: "B.Tech CSE (AI&ML) Since 2020", email: "aiml@imsec.ac.in" },
  CSD: { title: "Department of Computer Science and Design", since: "B.Tech CSD Since 2021", email: "csd@imsec.ac.in" },
  IT: { title: "Department of Information Technology", since: "B.Tech IT Since 2002", email: "it@imsec.ac.in" },
  ECE: { title: "Department of Electronics and Communication Engineering", since: "B.Tech ECE Since 2002", email: "ece@imsec.ac.in" },
  BT: { title: "Department of Biotechnology", since: "B.Tech BT Since 2002", email: "bt@imsec.ac.in" },
  ASH: { title: "Department of Applied Science and Humanities", since: "B.Tech CSE Since 2002", email: "ash@imsec.ac.in" },
  MCA: { title: "Department of Computer Application", since: "MCA Since 2001", email: "mca@imsec.ac.in" },
  MBA: { title: "Department of Master of Business Administration", since: "MBA Since 2003", email: "mba@imsec.ac.in" },
  MTECH: { title: "Department of Master of Technology", since: "M.Tech Since 2010", email: "mtech@imsec.ac.in" },
};

export const getDepartmentInfo = (pathname = "") => {
  const m = pathname.match(/\/Departments\/([^/?#]+)/i);
  if (!m) return null;
  const key = Object.keys(DEPARTMENT_INFO).find(
    (k) => k.toLowerCase() === m[1].toLowerCase(),
  );
  return key ? DEPARTMENT_INFO[key] : null;
};

export default DEPARTMENT_INFO;
