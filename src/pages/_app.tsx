import { type AppType } from "next/dist/shared/lib/utils";
import { ThemeProvider } from "~/lib/theme";
import "~/styles/globals.css";

const MyApp: AppType = ({ Component, pageProps }) => {
  return (
    <ThemeProvider>
      <Component {...pageProps} />
    </ThemeProvider>
  );
};

export default MyApp;
