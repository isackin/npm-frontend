import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import axios from "axios";
import dayjs from "dayjs";
import * as React from 'react';
import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useGetToken from "../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import SkeletonLoader from '../../components/SkeletonLoader/SkeletonLoader';

const TPDFView = () => {
  const { url, urlWithoutToken } = useSystemURLCon();
  const navigate = useNavigate();
  const { getToken, removeToken } = useGetToken();
  const { id } = useParams();
  const [pdf, setPdf] = useState([]);
  const [pdfUrl, setPdfUrl] = useState("");
  const [currentBook, setCurrentBook] = useState(null);
  const [expire, setExpire] = useState();
  const [open, setOpen] = useState(false);
  const [check, setCheck] = useState(false);
  const [iframeReady, setIframeReady] = useState(false);
  const iframeRef = useRef(null);

  // FIX 1: Patch AdminLTE before it initializes
  useEffect(() => {
    // This runs first to patch AdminLTE
    const patchAdminLTE = () => {
      if (window.jQuery && window.jQuery.fn && window.jQuery.fn.IFrame) {
        const originalIFrame = window.jQuery.fn.IFrame;

        // Create safe wrapper
        window.jQuery.fn.IFrame = function (options) {
          // Filter out null elements safely
          const validElements = Array.from(this).filter(el =>
            el && el.nodeType === 1 && el.tagName
          );

          if (validElements.length === 0) {
            return this;
          }

          // Create new jQuery object with only valid elements
          const $valid = window.jQuery(validElements);
          return originalIFrame.call($valid, options);
        };

        console.log('AdminLTE IFrame plugin patched successfully');
      }
    };

    // Try to patch immediately
    patchAdminLTE();

    // Also patch on next tick in case AdminLTE loads later
    const timer = setTimeout(patchAdminLTE, 100);

    return () => clearTimeout(timer);
  }, []);

  // FIX 2: Prevent AdminLTE auto-initialization on this iframe
  useEffect(() => {
    // Remove any AdminLTE auto-init listeners
    const removeAutoInit = () => {
      if (window.jQuery) {
        // Remove AdminLTE's load event listeners
        window.jQuery(document).off('load.pl AdminLTE');
        window.jQuery(document).off('load');

        // Prevent auto-initialization on our iframe
        const observer = new MutationObserver(() => {
          const iframes = document.querySelectorAll('iframe');
          iframes.forEach(iframe => {
            if (iframe !== iframeRef.current) {
              iframe.setAttribute('data-adminlte-auto-iframe', 'false');
            }
          });
        });

        observer.observe(document.body, { childList: true, subtree: true });

        return () => observer.disconnect();
      }
    };

    const cleanup = removeAutoInit();
    return cleanup;
  }, []);

  useEffect(() => {
    GetRequests();
  }, [id]);

  const GetRequests = async () => {
    try {
      const token = getToken("csrf-token");
      const response = await axios.get(`${url}/libraries/pdfs`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 200) {
        const pdfData = response.data.data || [];
        setPdf(pdfData);

        const targetBook = pdfData.find(
          (book) => book.book_id === parseInt(id)
        );
        setExpire(targetBook?.book_to_date);

        if (targetBook) {
          setCurrentBook(targetBook);
          const fullPdfUrl = `${urlWithoutToken}/book-uploaded-files/pdf/${targetBook.book_pdf}`;
          setPdfUrl(fullPdfUrl);
        } else {
          setCurrentBook(null);
          setPdfUrl("");
        }
      }
    } catch (error) {
      setPdf([]);
      setCurrentBook(null);
      setPdfUrl("");

      if (error?.response?.status === 500) {
        removeToken("csrf-token");
        navigate("/access-denied");
      }
    }
  };

  // FIX 3: Initialize AdminLTE manually only when iframe is ready
  const handleIframeLoad = () => {
    setIframeReady(true);

    // Initialize AdminLTE manually with delay
    setTimeout(() => {
      if (iframeRef.current && window.jQuery && window.jQuery.fn.IFrame) {
        try {
          window.jQuery(iframeRef.current).IFrame({
            autoIframeMode: false // Disable auto mode
          });
        } catch (error) {
          console.log('Manual AdminLTE init skipped:', error.message);
        }
      }
    }, 500);
  };

  useEffect(() => {
    const disableRightClick = (e) => e.preventDefault();
    window.addEventListener("contextmenu", disableRightClick);
    document.addEventListener("contextmenu", disableRightClick);

    return () => {
      window.removeEventListener("contextmenu", disableRightClick);
      document.removeEventListener("contextmenu", disableRightClick);
    };
  }, []);

  useEffect(() => {
    const disableScreenshotKeys = (e) => {
      if (e.key === "PrintScreen" || e.code === "PrintScreen") {
        e.preventDefault();
        return false;
      }

      if (e.key === "s" && e.shiftKey && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        return false;
      }

      if (e.key === "PrintScreen" && e.altKey) {
        e.preventDefault();
        return false;
      }

      if (
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "i" || e.key === "J" || e.key === "j" || e.key === "C" || e.key === "c")) ||
        (e.key === "F12")
      ) {
        e.preventDefault();
        return false;
      }
    };

    window.addEventListener("keydown", disableScreenshotKeys);

    return () => {
      window.removeEventListener("keydown", disableScreenshotKeys);
    };
  }, []);

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      .pdf-frame {
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        -ms-user-select: none !important;
        user-select: none !important;
        
        /* Prevent text selection */
        -webkit-touch-callout: none !important;
        
        /* Make content harder to capture */
        filter: none;
      }
      
      .pdf-protection-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: transparent;
        z-index: 999999;
        pointer-events: none;
      }
      
      /* Anti-screen capture techniques */
      @media print {
        body * {
          visibility: hidden;
        }
        .pdf-frame, .pdf-frame * {
          visibility: visible;
        }
        .pdf-frame {
          position: absolute;
          left: 0;
          top: 0;
        }
      }
    `;

    document.head.appendChild(style);

    // Add transparent overlay
    const overlay = document.createElement('div');
    overlay.className = 'pdf-protection-overlay';
    document.body.appendChild(overlay);

    return () => {
      document.head.removeChild(style);
      document.body.removeChild(overlay);
    };
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        alert("This is a CONFIDENTIAL Property of NMP, DO NOT SHARE");
      }
    };

    const handleBlur = () => {
      console.log("tab switch");
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useEffect(() => {
    const preventDrag = (e) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    };

    const iframe = iframeRef.current;
    if (iframe) {
      iframe.contentWindow?.document?.addEventListener('dragstart', preventDrag);
      iframe.contentWindow?.document?.addEventListener('drop', preventDrag);
    }

    document.addEventListener('dragstart', preventDrag);
    document.addEventListener('drop', preventDrag);

    return () => {
      if (iframe) {
        iframe.contentWindow?.document?.removeEventListener('dragstart', preventDrag);
        iframe.contentWindow?.document?.removeEventListener('drop', preventDrag);
      }
      document.removeEventListener('dragstart', preventDrag);
      document.removeEventListener('drop', preventDrag);
    };
  }, [pdfUrl]);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (dayjs().diff(expire, "day") > 0) {
      window.open("about:blank", "_self");
      window.close();
      setCheck(false);
    } else {
      setCheck(true);
      const blockKeys = (e) => {
        if (
          e.ctrlKey &&
          ["p", "s", "u", "c"].includes(e.key.toLowerCase())
        ) {
          e.preventDefault();
          e.stopPropagation();
        }

        if (e.key === "F12" || e.code === "F12") {
          e.preventDefault();
          return false;
        }
      };

      window.addEventListener("keydown", blockKeys);

      const devtools = /./;
      devtools.toString = function () {
        setOpen(true);
        return '';
      };

      console.log('%c', devtools);

      return () => window.removeEventListener("keydown", blockKeys);
    }
  }, [expire]);

  const WatermarkOverlay = () => (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: 99999,
      background: 'transparent',
      overflow: 'hidden'
    }}>
      {Array.from({ length: 50 }).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            color: 'rgba(255, 0, 0, 0.1)',
            fontSize: '24px',
            fontWeight: 'bold',
            transform: `rotate(-45deg)`,
            whiteSpace: 'nowrap',
            top: `${(i % 10) * 20}%`,
            left: `${(i % 5) * 25}%`,
            userSelect: 'none',
            pointerEvents: 'none'
          }}
        >
          CONFIDENTIAL - {currentBook?.book_title || 'PROTECTED CONTENT'}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <div className="pdf-fullscreen-wrapper">
        <div className="">
          {/* {check ? <SkeletonLoader onViewMode={'update'} /> : */}
          <div style={{ position: 'relative' }}>
            {/* FIX 4: Add specific attributes to prevent auto-init */}
            <iframe
              ref={iframeRef}
              width="100%"
              height="950px"
              className="pdf-frame"
              src={`${pdfUrl}#toolbar=0&navpanes=0`}
              title={`PDF Viewer - ${currentBook?.book_title}`}
              onLoad={handleIframeLoad}
              onContextMenu={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
              style={{
                border: 'none',
                pointerEvents: 'auto'
              }}
              sandbox="allow-scripts allow-same-origin"
              allow="fullscreen"
              data-adminlte-auto-iframe="false"
              data-adminlte-iframe="false"
              data-init="manual"
            />
            <WatermarkOverlay />
          </div>
          {/* } */}
        </div>
      </div>
      <React.Fragment>
        <Dialog open={open} onClose={handleClose}>
          <DialogTitle className='m-auto pb-5'>
            <div className='shadow-lg rounded-circle p-4'>
              <span className="material-icons-outlined text-danger" style={{ fontSize: "100px" }}>warning</span>
            </div>
          </DialogTitle>  
          <DialogContent>
            <DialogContentText component="div" className="m-auto">
              <div className="d-flex align-items-center text-center">
                <div>
                  <span className=''><strong>SECURITY WARNING:</strong></span><br></br>
                  <div className="border-bottom w-100 pt-1 mb-1"></div>
                  <span>Screenshots and screen recording are disabled for this content.</span><br></br>
                  <span>Any attempt to capture this content may result in access termination.</span>
                </div>
              </div>
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Close</Button>
          </DialogActions>
        </Dialog>
      </React.Fragment>
    </>
  );
};

export default TPDFView;