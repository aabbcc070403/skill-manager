import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
          <div className="max-w-2xl w-full bg-card border rounded-lg shadow-lg">
            {/* 头部 */}
            <div className="p-6 border-b border-border bg-destructive/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
                  <span className="text-destructive text-lg">⚠</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">
                    应用出现错误
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    抱歉，应用遇到了一个意外错误
                  </p>
                </div>
              </div>
            </div>

            {/* 错误信息 */}
            <div className="p-6">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-foreground mb-2">
                  错误信息
                </h2>
                <div className="p-3 bg-muted rounded-md">
                  <code className="text-sm text-destructive font-mono">
                    {this.state.error?.message || '未知错误'}
                  </code>
                </div>
              </div>

              {/* 错误堆栈（开发环境） */}
              {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
                <div className="mb-4">
                  <h2 className="text-sm font-semibold text-foreground mb-2">
                    错误堆栈
                  </h2>
                  <div className="p-3 bg-muted rounded-md overflow-auto max-h-48">
                    <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap">
                      {this.state.error?.stack}
                    </pre>
                  </div>
                </div>
              )}

              {/* 建议操作 */}
              <div className="mb-6">
                <h2 className="text-sm font-semibold text-foreground mb-2">
                  建议操作
                </h2>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>点击下方按钮重试</li>
                  <li>刷新浏览器页面</li>
                  <li>检查浏览器控制台是否有更多错误信息</li>
                  <li>如果问题持续存在，请检查配置文件是否损坏</li>
                </ul>
              </div>

              {/* 操作按钮 */}
              <div className="flex items-center gap-3">
                <button
                  onClick={this.handleReset}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  重试
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/90 transition-colors"
                >
                  刷新页面
                </button>
              </div>
            </div>

            {/* 底部信息 */}
            <div className="p-4 border-t border-border bg-muted/50">
              <p className="text-xs text-center text-muted-foreground">
                Skill Manager v1.0.0 | 如果问题持续存在，请提交 Issue
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
